import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Chat } from '../../src/views/Chat';
import { chatCacheKey } from '../../src/lib/chatOpen';
import { matchCacheKey } from '../../src/lib/matchCache';

let mockRoute = 'room';
let mockUser = { id: 'me' };
const mockRouter = { push: jest.fn(), replace: jest.fn() };
const mockPresence = {
  subscribeToUser: jest.fn(), unsubscribeFromUser: jest.fn(),
  isUserOnline: () => false, getLastSeen: () => null
};
const mockUnread = jest.fn();
const mockProfile = jest.fn();
const mockBlock = jest.fn();
const mockMatch = jest.fn();
const mockPair = jest.fn();
const mockHistory = jest.fn();
const mockRead = jest.fn();
const mockWriteMatch = jest.fn();
const mockMessages = new Map<string, any>();
const mockBulkPut = jest.fn();
let mockSubscription: (status: string) => void;

jest.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  useParams: () => ({ id: mockRoute }),
}));
jest.mock('../../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: mockUser }) }));
jest.mock('../../src/context/CallContext', () => ({ useCall: () => ({}) }));
jest.mock('../../src/context/ToastContext', () => ({ useToast: () => ({ showToast: jest.fn() }) }));
jest.mock('../../src/context/PresenceContext', () => ({ usePresence: () => mockPresence }));
jest.mock('../../src/context/NotificationContext', () => ({ useNotifications: () => ({ setUnreadMessageCount: mockUnread }) }));
jest.mock('../../src/services/blockService', () => ({ checkBlockStatus: (...args: unknown[]) => mockBlock(...args) }));
jest.mock('../../src/services/profileCache', () => ({ getCachedProfile: (id: string) => mockProfile(id) }));
jest.mock('dexie-react-hooks', () => ({
  useLiveQuery: (_query: () => unknown, [matchId]: string[]) =>
    Array.from(mockMessages.values()).filter(row => row.match_id === matchId),
}));
jest.mock('../../src/lib/db', () => ({
  db: {
    transaction: async (_mode: string, _table: unknown, fn: () => Promise<void>) => fn(),
    messages: {
      bulkGet: async (ids: string[]) => ids.map(id => mockMessages.get(id)),
      bulkPut: (rows: unknown[]) => mockBulkPut(rows),
    },
    outbox: { where: () => ({ equals: () => ({ toArray: async () => [] }) }) },
  }
}));
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    channel: () => ({
      on() { return this; },
      subscribe(cb: typeof mockSubscription) { mockSubscription = cb; return this; },
      send: async () => {},
    }),
    removeChannel: jest.fn(),
    from: (table: string) => {
      if (table === 'matches') {
        return {
          upsert: mockWriteMatch, insert: mockWriteMatch,
          select: () => ({
            eq: (_key: string, value: string) => ({ maybeSingle: () => mockMatch(value) }),
            or: (filter: string) => ({
              order() { return this; },
              limit: (n: number) => ({ maybeSingle: () => mockPair(filter, n) }),
            }),
          })
        };
      }
      return {
        select: () => ({
          eq: (_key: string, value: string) => ({
            order: () => ({ limit: (n: number) => mockHistory(value, n) }),
          })
        }),
        update: () => ({
          eq: (_key: string, value: string) => ({ neq: () => ({ eq: () => mockRead(value) }) })
        }),
      };
    },
  },
}));

function deferred() {
  let resolve!: (value: unknown) => void;
  const promise = new Promise(done => { resolve = done; });
  return { resolve, promise };
}

const room = { id: 'room', user_a: 'me', user_b: 'other' };
const profile = { id: 'other', real_name: 'Sam' };
const message = {
  id: 'message', sender_id: 'other', text: 'Hi from yesterday',
  created_at: '2026-02-01T01:00:00.000Z', is_read: false,
};
const cached = { ...message, match_id: 'room', created_at: 50, is_read: true, status: 'sent' };

beforeEach(() => {
  jest.resetAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  mockRoute = 'room';
  mockUser = { id: 'me' };
  mockMessages.clear();
  mockBulkPut.mockImplementation(async rows => {
    for (const row of rows) mockMessages.set(row.id, row);
  });
  mockMatch.mockResolvedValue({ data: room });
  mockPair.mockResolvedValue({ data: null });
  mockProfile.mockResolvedValue(profile);
  mockBlock.mockResolvedValue({ isBlocked: false, isBlockedBy: false });
  mockHistory.mockResolvedValue({ data: [message] });
  mockRead.mockResolvedValue({ count: 1 });
});

test('a warm room paints its header and cached messages while match validation is still pending', async () => {
  const pending = deferred();
  mockMatch.mockReturnValueOnce(pending.promise);
  localStorage.setItem(matchCacheKey('me'), JSON.stringify([{ id: 'room', partner: { id: 'other', realName: 'Sam' } }]));
  mockMessages.set('message', cached);
  render(<Chat />);
  expect(screen.getByText('Sam')).toBeInTheDocument();
  expect(screen.getByText(message.text)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Message input'), { target: { value: 'new message' } });
  expect(screen.getByLabelText('Send message')).toBeDisabled();
  expect(mockRead).not.toHaveBeenCalled();
  await act(async () => { pending.resolve({ data: room }); });
  expect(screen.getByLabelText('Send message')).toBeEnabled();
  expect(mockMessages.get(message.id).is_read).toBe(true);
  expect(mockUnread).toHaveBeenCalledTimes(1);
  expect(screen.getAllByText(message.text)).toHaveLength(1);
});

test('a cold room renders history without waiting for a slow profile or block check', async () => {
  const pendingProfile = deferred();
  const pendingBlock = deferred();
  mockProfile.mockReturnValueOnce(pendingProfile.promise);
  mockBlock.mockReturnValueOnce(pendingBlock.promise);
  render(<Chat />);
  await screen.findByText(message.text);
  expect(mockHistory).toHaveBeenCalledWith('room', 50);
  expect(mockProfile).toHaveBeenCalledWith('other');
  expect(mockBlock).toHaveBeenCalledWith('other', 'me');
  expect(mockRead).not.toHaveBeenCalled();
  expect(screen.getByLabelText('Start voice call')).toBeDisabled();
  await act(async () => { pendingProfile.resolve(profile); });
  expect(screen.getByText('Sam')).toBeInTheDocument();
  await act(async () => { pendingBlock.resolve({ isBlocked: false, isBlockedBy: true }); });
  expect(screen.getByText('User unavailable')).toBeInTheDocument();
  expect(mockRead).not.toHaveBeenCalled();
});

test('a slow successful block check releases one receipt without reloading the page', async () => {
  const pendingBlock = deferred();
  mockBlock.mockReturnValueOnce(pendingBlock.promise);
  render(<Chat />);
  await screen.findByText(message.text);
  expect(mockRead).not.toHaveBeenCalled();
  await act(async () => { pendingBlock.resolve({ isBlocked: false, isBlockedBy: false }); });
  expect(mockRead).toHaveBeenCalledTimes(1);
  expect(mockHistory).toHaveBeenCalledTimes(1);
});

test('a failed match lookup can be retried and never falls through to creating a match', async () => {
  mockMatch.mockResolvedValueOnce({ data: null, error: { message: 'offline' } });
  render(<Chat />);
  fireEvent.click(await screen.findByText('Try again'));
  await screen.findByText('Sam');
  expect(mockPair).not.toHaveBeenCalled();
  expect(mockWriteMatch).not.toHaveBeenCalled();
});

test.each([null, { id: 'room', user_a: 'someone', user_b: 'else' }])(
  'no profile or message access on a missing or unrelated match (%j)', async data => {
    mockMatch.mockResolvedValueOnce({ data });
    render(<Chat />);
    await screen.findByText('You need a match to start this chat.');
    expect(mockHistory).not.toHaveBeenCalled();
    expect(mockWriteMatch).not.toHaveBeenCalled();
    expect(mockProfile).not.toHaveBeenCalled();
    expect(mockRead).not.toHaveBeenCalled();
  });

test('a profile link opens one existing match without repeating the match request', async () => {
  mockRoute = 'other';
  mockMatch.mockResolvedValueOnce({ data: null });
  mockPair.mockResolvedValueOnce({ data: room });
  render(<Chat />);
  await screen.findByText(message.text);
  expect(mockPair).toHaveBeenCalledWith(expect.stringContaining('other'), 1);
  expect(mockHistory).toHaveBeenCalledWith('room', 50);
  expect(mockMatch).toHaveBeenCalledTimes(1);
});

test('an old conversation cannot replace the next header, messages or draft', async () => {
  const pending = deferred();
  mockHistory.mockReturnValueOnce(pending.promise);
  const view = render(<Chat />);
  await screen.findByText('Sam');
  fireEvent.change(screen.getByLabelText('Message input'), { target: { value: 'private draft' } });
  mockRoute = 'other-room';
  mockMatch.mockResolvedValueOnce({ data: { ...room, id: 'other-room', user_b: 'new' } });
  mockProfile.mockResolvedValueOnce({ id: 'new', real_name: 'Alex' });
  mockHistory.mockResolvedValueOnce({ data: [] });
  view.rerender(<Chat />);
  await screen.findByText('Alex');
  await act(async () => { pending.resolve({ data: [message] }); });
  expect(screen.getByLabelText('Message input')).toHaveValue('');
  expect(mockBulkPut).not.toHaveBeenCalled();
  expect(screen.queryByText('Sam')).toBeNull();
  expect(mockPresence.unsubscribeFromUser).toHaveBeenCalledWith('other');
});

test('a failed page keeps cached content, offers retry and never claims the room is empty', async () => {
  mockHistory.mockResolvedValueOnce({ error: { message: 'offline' } });
  mockMessages.set(message.id, cached);
  render(<Chat />);
  await screen.findByText('Try again');
  expect(screen.getByText(message.text)).toBeInTheDocument();
  expect(screen.queryByText('No messages yet.')).toBeNull();
  expect(mockRead).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Try again'));
  await waitFor(() => expect(mockRead).toHaveBeenCalledTimes(1));
  expect(mockMatch).toHaveBeenCalledTimes(1);
});

test('storage failure still renders the server page, including legacy message objects', async () => {
  mockBulkPut.mockRejectedValueOnce(new Error('quota exceeded'));
  mockHistory.mockResolvedValueOnce({ data: [{ ...message, text: { content: 'Visible without storage' } }] });
  render(<Chat />);
  await screen.findByText('Visible without storage');
});

test('a realtime reconnect catches up with the latest page after a gap', async () => {
  render(<Chat />);
  await screen.findByText(message.text);
  mockHistory.mockResolvedValueOnce({ data: [{ ...message, id: 'later', text: 'While offline' }] });
  await act(async () => {
    mockSubscription('CHANNEL_ERROR');
    mockSubscription('SUBSCRIBED');
  });
  expect(mockHistory).toHaveBeenCalledTimes(2);
  expect(mockMessages.get('later').text).toBe('While offline');
});

test('changing accounts never paints an earlier student’s cached conversation', async () => {
  sessionStorage.setItem(chatCacheKey('me', 'room'), JSON.stringify({ partner: { id: 'other', realName: 'Sam' } }));
  mockMatch.mockReturnValue(new Promise(() => {}));
  mockMessages.set('message', cached);
  const view = render(<Chat />);
  expect(screen.getByText('Sam')).toBeInTheDocument();
  mockUser = { id: 'another-account' };
  view.rerender(<Chat />);
  expect(screen.queryByText('Sam')).toBeNull();
  expect(screen.queryByText(message.text)).toBeNull();
});
