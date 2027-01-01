import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Matches } from '../../src/views/Matches';
import { db } from '../../src/lib/db';
import { supabase } from '../../src/lib/supabase';

import { matchCacheKey } from '../../src/lib/matchCache';
const mockUser = { id: 'me' };
const mockUnread = jest.fn();
const mockNavigation = {push: jest.fn(), prefetch: jest.fn()};
let mockInsert: (payload: { new: Record<string, unknown> }) => void;

jest.mock('next/navigation', () => ({ useRouter: () => mockNavigation }));
jest.mock('../../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: mockUser }) }));
jest.mock('../../src/context/PresenceContext', () => ({
  usePresence: () => ({ isUserOnline: () => false, subscribeToUsers: jest.fn(), unsubscribeFromUser: jest.fn() })
}));
jest.mock('../../src/context/NotificationContext', () => ({
  useNotifications: () => ({ setUnreadMessageCount: mockUnread })
}));
jest.mock('../../src/lib/db', () => ({
  db: { matches: { get: jest.fn(async () => undefined), put: jest.fn(async () => undefined) } }
}));
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: {} } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: jest.fn() } } })
    },
    rpc: jest.fn(),
    removeChannel: jest.fn(),
    channel: () => ({
      on(_: string, options: { table: string; event: string }, callback: typeof mockInsert) {
        if (options.table === 'messages' && options.event === 'INSERT') mockInsert = callback;
        return this;
      },
      subscribe() { return this; }
    })
  }
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockUser.id = 'me';
  localStorage.clear();
  sessionStorage.clear();
});

test('a sent message survives the preview RPC and live replies update the same conversation', async () => {
  (supabase.rpc as jest.Mock).mockResolvedValueOnce({ data: [{
    match_id: 'chat', partner_id: 'other', partner_profile: { real_name: 'Sam' },
    last_message: { id: 'first', sender_id: 'me', text: 'Meet after class?' }
  }] });
  render(<Matches />);
  await screen.findByText('Meet after class?');
  expect(db.matches.put).toHaveBeenCalledWith(expect.objectContaining({ id: matchCacheKey('me'), chats: [expect.objectContaining({ lastMessage: 'Meet after class?' })] }));

  act(() => mockInsert({ new: { match_id: 'chat', sender_id: 'me', text: 'At five?' } }));
  expect(screen.getByText('At five?')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Chat with Sam' })).toBeInTheDocument();
  act(() => mockInsert({ new: { match_id: 'chat', sender_id: 'other', text: 'Sure!' } }));
  expect(screen.getByText('Sure!')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Chat with Sam, 1 unread' })).toBeInTheDocument();
});

test.each(['IndexedDB', 'localStorage'])('reopening with a legacy %s preview shows text before refresh', async store => {
  const cached = [{ id: 'chat', partner: { id: 'other', realName: 'Sam' }, lastMessage: { text: 'See you!' } }];
  if (store === 'IndexedDB') (db.matches.get as jest.Mock).mockResolvedValueOnce({ chats: cached });
  else localStorage.setItem(matchCacheKey('me'), JSON.stringify(cached));
  (supabase.rpc as jest.Mock).mockReturnValueOnce(new Promise(() => {}));
  render(<Matches />);
  await screen.findByText('See you!');
});

const preview = {
  match_id: 'chat', partner_id: 'other', partner_profile: { real_name: 'Sam' },
  last_message: { id: 'msg', sender_id: 'other', text: 'Fresh message' },
  last_message_time: '2026-11-01T02:00:00Z', unread_count: 1
};

test('a late IndexedDB page cannot replace a fresh network response', async () => {
  let finish!: (result: unknown) => void;
  (db.matches.get as jest.Mock).mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  (supabase.rpc as jest.Mock).mockResolvedValueOnce({data: [preview]});
  render(<Matches />);
  await screen.findByText('Fresh message');
  await act(async () => finish({chats: []}));
  const button = screen.getByRole('button', {name:'Chat with Sam, 1 unread'});
  fireEvent.focus(button);
  expect(mockNavigation.prefetch).toHaveBeenCalledWith('/chat/chat');
  fireEvent.click(button);
  expect(mockNavigation.push).toHaveBeenCalledWith('/chat/chat');
  expect(supabase.rpc).toHaveBeenCalledTimes(1);
});

test('unowned previews and a previous account’s pending request never appear after switching', async () => {
  let finish!: (result: unknown) => void;
  localStorage.setItem('otherhalf_matches_cache_v6', JSON.stringify([
    { id: 'old', partner: {id:'other',realName:'Sam'}, lastMessage: 'Not mine' }
  ]));
  (supabase.rpc as jest.Mock).mockReturnValueOnce(new Promise(resolve => { finish = resolve; }))
    .mockResolvedValueOnce({data: []});
  const view = render(<Matches />);
  expect(screen.queryByText('Not mine')).toBeNull();
  mockUser.id = 'new';
  view.rerender(<Matches />);
  await screen.findByText('No matches yet');
  await act(async () => finish({data: [preview]}));
  expect(screen.queryByText('Sam')).toBeNull();
  expect(db.matches.put).toHaveBeenCalledTimes(1);
  expect(localStorage.getItem(matchCacheKey('new'))).toEqual('[]');
});

test('duplicate and older deliveries never increase unread or replace the latest message', async () => {
  (supabase.rpc as jest.Mock).mockResolvedValueOnce({data: [preview]});
  render(<Matches />);
  await screen.findByText('Fresh message');
  for (const [id, created_at] of [['msg', preview.last_message_time], ['prior', '2025-12-01T02:00:00Z']]) {
    act(() => mockInsert({new:{id, created_at, sender_id:'other',match_id:'chat',text:'Earlier'}}));
  }
  expect(screen.getByText('Fresh message')).toBeInTheDocument();
  expect(screen.getByRole('button', {name:'Chat with Sam, 1 unread'})).toBeInTheDocument();
});

test('when offline on a cold open, retry restores the list without a false empty state', async () => {
  (supabase.rpc as jest.Mock).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({data:[preview]});
  render(<Matches />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t load');
  expect(screen.queryByText('No matches yet')).toBeNull();
  fireEvent.click(screen.getByText('Retry'));
  await screen.findByText('Fresh message');
  expect(screen.queryByRole('alert')).toBeNull();
});

test('a delayed refresh cannot overwrite a newer real-time preview', async () => {
  let finish!: (result: unknown) => void;
  localStorage.setItem(matchCacheKey('me'), JSON.stringify([
    {id:'chat',partner:{id:'other',realName:'Sam'},lastMessage:'Cached',unreadCount:0}
  ]));
  (supabase.rpc as jest.Mock).mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  render(<Matches />);
  expect(screen.getByText('Cached')).toBeInTheDocument();
  act(() => mockInsert({new:{id:'live',sender_id:'other',match_id:'chat',text:'Live reply',created_at:'2026-11-02T01:00:00Z'}}));
  await act(async () => finish({data:[preview]}));
  expect(screen.getByText('Live reply')).toBeInTheDocument();
});
