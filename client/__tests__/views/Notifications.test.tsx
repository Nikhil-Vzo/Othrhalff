import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { NotificationProvider } from '../../src/context/NotificationContext';
import { Notifications } from '../../src/views/Notifications';
import { supabase } from '../../src/lib/supabase';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('../../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: { id: 'me' } }) }));
jest.mock('../../src/services/profileCache', () => ({ getCachedProfilesBulk: async () => new Map() }));
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    from: jest.fn(), channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: jest.fn()
  }
}));

const like = { id: 'n1', type: 'like', from_user_id: 'sam', title: 'New like', created_at: new Date().toISOString() };
const lookup = jest.fn();
const swipe = jest.fn();
const previous = jest.fn();
const remove = jest.fn();
const scope = jest.fn();
const list = jest.fn();
const button = (name: string) => screen.getByRole('button', { name });

function mount(rows = [like]) {
  list.mockResolvedValue({ data: rows });
  (supabase.from as jest.Mock).mockImplementation((table: string) => {
    if (table === 'matches') return {
      select: () => ({ or: (filter: string) => filter.startsWith('and(') ? { limit: lookup } : { data: [] } })
    };
    if (table === 'swipes') return {
      select: () => ({ eq() { return this; }, maybeSingle: previous }), upsert: swipe
    };
    if (table === 'profiles') return {
      select: () => ({ eq: () => ({ single: async () => ({ data: { id: 'sam', anonymous_id: 'Sam' } }) }) })
    };
    return {
      select: () => ({ eq: () => ({ order: () => ({ limit: list }) }) }),
      delete: () => ({ eq(...args: string[]) { scope(...args); return this; }, select: remove }),
      update: () => ({ eq() { return this; } })
    };
  });
  render(<NotificationProvider><Notifications /></NotificationProvider>);
}

beforeEach(() => {
  jest.resetAllMocks();
  lookup.mockResolvedValue({ data: [] });
  previous.mockResolvedValue({ data: null });
  swipe.mockResolvedValue({});
  remove.mockResolvedValue({ data: [{ id: like.id }] });
});

test('double tap accepts once and navigates only after a confirmed match', async () => {
  lookup.mockResolvedValueOnce({ data: [] }).mockResolvedValueOnce({ data: [{ id: 'match' }] });
  mount();
  const accept = await screen.findByRole('button', { name: 'Accept' });
  fireEvent.click(accept);
  fireEvent.click(accept);
  expect(button('Ignore')).toBeDisabled();
  await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/chat/match'));
  expect(swipe).toHaveBeenCalledTimes(1);
  expect(swipe).toHaveBeenCalledWith({ liker_id: 'me', target_id: 'sam', action: 'like' }, expect.anything());
  expect(remove).toHaveBeenCalledTimes(1);
});

test('a pending match keeps the request and retry checks the saved like without another swipe', async () => {
  mount();
  fireEvent.click(await screen.findByText('Accept'));
  await screen.findByText(/No match yet/);
  expect(remove).not.toHaveBeenCalled();
  expect(mockPush).not.toHaveBeenCalled();
  previous.mockResolvedValue({ data: { action: 'like' } });
  lookup.mockResolvedValueOnce({ data: [] }).mockResolvedValueOnce({ data: [{ id: 'chat' }] });
  fireEvent.click(button('Accept'));
  await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/chat/chat'));
  expect(swipe).toHaveBeenCalledTimes(1);
});

test.each(['lookup', 'swipe'])('%s failure preserves the like for retry', async step => {
  (step === 'lookup' ? lookup : swipe).mockResolvedValueOnce({ error: new Error('offline') });
  mount();
  fireEvent.click(await screen.findByText('Accept'));
  await screen.findByRole('alert');
  expect(button('Accept')).toBeEnabled();
  expect(remove).not.toHaveBeenCalled();
  expect(mockPush).not.toHaveBeenCalled();
});

test.each([{ error: new Error('offline') }, { data: [] }])('unconfirmed Ignore stays visible and can be retried', async result => {
  remove.mockResolvedValueOnce(result);
  mount();
  fireEvent.click(await screen.findByText('Ignore'));
  expect(button('Ignore')).toHaveAttribute('aria-busy', 'true');
  await screen.findByRole('alert');
  fireEvent.click(button('Ignore'));
  await screen.findByText('All caught up!');
  expect(scope).toHaveBeenCalledWith('user_id', 'me');
  expect(scope).toHaveBeenCalledWith('from_user_id', 'sam');
  expect(scope).toHaveBeenCalledWith('type', 'like');
  expect(swipe).not.toHaveBeenCalled();
});

test('profile preview reuses an existing chat even if notification cleanup fails', async () => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  lookup.mockResolvedValue({ data: [{ id: 'existing' }] });
  remove.mockResolvedValue({ error: new Error('offline') });
  mount();
  fireEvent.click(await screen.findByText('View profile'));
  const dialog = within(await screen.findByRole('dialog'));
  fireEvent.click(dialog.getByText('Accept'));
  await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/chat/existing'));
  expect(swipe).not.toHaveBeenCalled();
});

test('simultaneous matches deduplicate only for the same sender', async () => {
  const match = { ...like, type: 'match', title: 'New match' };
  mount([match, { ...match, id: 'n2' }, { ...match, id: 'n3', from_user_id: 'alex' }]);
  expect(await screen.findAllByText('New match')).toHaveLength(2);
});

test('a failed load offers retry instead of an empty inbox', async () => {
  list.mockResolvedValueOnce({ error: new Error('offline') });
  mount();
  await screen.findByRole('alert');
  expect(screen.queryByText('All caught up!')).not.toBeInTheDocument();
  fireEvent.click(button('Retry'));
  await screen.findByText('Accept');
});
