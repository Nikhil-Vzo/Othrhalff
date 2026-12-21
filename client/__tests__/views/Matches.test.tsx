import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { Matches } from '../../src/views/Matches';
import { db } from '../../src/lib/db';
import { supabase } from '../../src/lib/supabase';

const mockUser = { id: 'me' };
const mockUnread = jest.fn();
let mockInsert: (payload: { new: Record<string, unknown> }) => void;

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('../../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: mockUser }) }));
jest.mock('../../src/context/PresenceContext', () => ({
  usePresence: () => ({ isUserOnline: () => false, subscribeToUsers: jest.fn(), unsubscribeFromUser: jest.fn() })
}));
jest.mock('../../src/context/NotificationContext', () => ({
  useNotifications: () => ({ setUnreadMessageCount: mockUnread })
}));
jest.mock('../../src/lib/db', () => ({
  db: { matches: { toArray: jest.fn(async () => []), bulkPut: jest.fn(async () => undefined) } }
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
  expect(db.matches.bulkPut).toHaveBeenCalledWith([expect.objectContaining({ lastMessage: 'Meet after class?' })]);

  act(() => mockInsert({ new: { match_id: 'chat', sender_id: 'me', text: 'At five?' } }));
  expect(screen.getByText('At five?')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Chat with Sam' })).toBeInTheDocument();
  act(() => mockInsert({ new: { match_id: 'chat', sender_id: 'other', text: 'Sure!' } }));
  expect(screen.getByText('Sure!')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Chat with Sam, 1 unread' })).toBeInTheDocument();
});

test.each(['IndexedDB', 'localStorage'])('reopening with a legacy %s preview shows text before refresh', async store => {
  const cached = [{ id: 'chat', partner: { id: 'other', realName: 'Sam' }, lastMessage: { text: 'See you!' } }];
  if (store === 'IndexedDB') (db.matches.toArray as jest.Mock).mockResolvedValueOnce(cached);
  else localStorage.setItem('otherhalf_matches_cache_v6', JSON.stringify(cached));
  (supabase.rpc as jest.Mock).mockReturnValueOnce(new Promise(() => {}));
  render(<Matches />);
  await screen.findByText('See you!');
});
