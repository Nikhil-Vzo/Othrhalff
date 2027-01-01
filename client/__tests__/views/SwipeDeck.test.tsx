import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Home } from '../../src/views/Home';

const mockViewer = { id: 'me', university: 'Campus', interests: [] };
const mockRead = jest.fn();
const mockSave = jest.fn();
const mockRight = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('../../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: mockViewer }) }));
jest.mock('../../src/context/NotificationContext', () => ({ useNotifications: () => ({ unreadCount: 0 }) }));
jest.mock('../../src/utils/analytics', () => ({ analytics: { swipeRight: () => mockRight(), swipeLeft: jest.fn() } }));
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    rpc: (name: string, fields: object) => ({ abortSignal: (signal: AbortSignal) => mockRead(name, fields, signal) }),
    from: () => ({
      upsert: (row: object, opts: object) => ({ abortSignal: () => mockSave(row, opts) })
    })
  }
}));

const student = (name: string) => ({
  id: name, real_name: name, age: 20, branch: 'Art', university: 'Campus'
});
const page = (...names: string[]) => ({ status: 200, data: names.map(student) });
const button = (name: RegExp) => screen.getByRole('button', { name });
const like = () => fireEvent.click(button(/Like profile/));
const pass = () => fireEvent.click(button(/Pass profile/));
const tick = async () => act(async () => { jest.advanceTimersByTime(200); });
const start = async () => { await act(async () => { render(<Home />); }); };

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  sessionStorage.clear();
  localStorage.setItem('hasSeenSwipeTutorial', 'true');
  mockViewer.id = 'me';
  mockRead.mockResolvedValue(page('Asha', 'Riya'));
  mockSave.mockResolvedValue({ error: null });
});
afterEach(() => { jest.useRealTimers(); });

test('a swipe starts before the animation ends and rapid taps cannot duplicate the same decision', async () => {
  let finish!: (value: object) => void;
  mockSave.mockReturnValueOnce(new Promise(r => { finish = r; }));
  await start();
  like();
  like();
  pass();
  expect(mockSave).toHaveBeenCalledTimes(1);
  expect(mockSave).toHaveBeenCalledWith({ liker_id: 'me', target_id: 'Asha', action: 'like' }, expect.anything());
  expect(mockRight).not.toHaveBeenCalled();
  await tick();
  expect(screen.getByText('Riya')).toBeVisible();
  like();
  await tick();
  expect(mockRight).toHaveBeenCalledTimes(1);
  expect(button(/Saving your swipes/)).toBeDisabled();
  await act(async () => { finish({ error: null }); });
  expect(mockRight).toHaveBeenCalledTimes(2);
  expect(mockSave).toHaveBeenCalledTimes(2);
});

test('the next student can be passed as soon as the previous card leaves', async () => {
  await start();
  pass();
  pass();
  await tick();
  pass();
  await tick();
  expect(mockSave.mock.calls.map(([row]) => row.target_id)).toEqual(['Asha', 'Riya']);
});

test.each(['like', 'pass'])('an unsaved %s is retriable without acting on the next card', async action => {
  mockSave.mockResolvedValueOnce({ error: new Error('offline') });
  await start();
  if (action === 'like') like(); else pass();
  await tick();
  expect(screen.getByRole('alert')).toHaveTextContent('Asha');
  expect(screen.getByText('Riya')).toBeVisible();
  expect(mockRight).not.toHaveBeenCalled();
  await act(async () => { fireEvent.click(button(/Retry/)); });
  expect(mockSave).toHaveBeenCalledTimes(2);
  expect(mockSave.mock.calls[1]).toEqual(mockSave.mock.calls[0]);
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByText('Riya')).toBeVisible();
});

test('a just-passed card can be reviewed and liked, with no second pass overwriting a like', async () => {
  mockRead.mockResolvedValue(page('Asha'));
  await start();
  pass();
  await tick();
  expect(mockSave.mock.calls[0][1]).toMatchObject({ ignoreDuplicates: true });
  await act(async () => { fireEvent.click(button(/Review skipped/)); });
  expect(screen.getByText('Asha')).toBeVisible();
  like();
  await tick();
  expect(mockSave.mock.calls[1][0]).toEqual({ liker_id: 'me', target_id: 'Asha', action: 'like' });
  expect(mockSave.mock.calls[1][1]).toMatchObject({ ignoreDuplicates: false });
  await act(async () => { fireEvent.click(button(/Review skipped/)); });
  expect(screen.queryByText('Asha')).toBeNull();
});

test('review continues past twenty skips even when liking a student shrinks the list', async () => {
  const skipped = Array.from({ length: 22 }, (_, i) => 'Student' + i);
  mockRead.mockImplementation(async (name, { limit_count, offset_count }) => name === 'get_skipped_profiles'
    ? page(...skipped.slice(offset_count, offset_count + limit_count)) : page());
  await start();
  await act(async () => { fireEvent.click(button(/Review skipped/)); });
  like();
  skipped.shift();
  await tick();
  for (let i = 1; i < 21; i++) {
    expect(screen.getByText('Student' + i)).toBeVisible();
    pass();
    await tick();
  }
  expect(screen.getByText('Student21')).toBeVisible();
  expect(mockSave).toHaveBeenCalledTimes(1);
});

test('a delayed skipped response cannot replace the global deck or clear its loading state', async () => {
  let finish!: (value: object) => void;
  mockRead.mockResolvedValueOnce(page()).mockReturnValueOnce(new Promise(r => { finish = r; }));
  await start();
  fireEvent.click(button(/Review skipped/));
  await act(async () => { fireEvent.click(button(/^Global$/)); });
  expect(mockRead.mock.calls[1][2].aborted).toBe(true);
  await act(async () => { finish(page('Wrong')); });
  expect(screen.queryByText('Wrong')).toBeNull();
  expect(screen.getByText('Asha')).toBeVisible();
});

test('a stale cached profile is removed on refresh even when other eligible rows remain', async () => {
  const view = render(<Home />);
  await screen.findByText('Asha');
  view.unmount();
  mockRead.mockResolvedValue(page('Riya', 'Riya', 'me'));
  await start();
  expect(screen.queryByText('Asha')).toBeNull();
  expect(screen.getByText('Riya')).toBeVisible();
  like();
  await tick();
  expect(button(/Review skipped/)).toBeVisible();
});

test('touch cancellation and vertical gestures never submit, a fast side flick still works', async () => {
  await start();
  const card = screen.getByAltText('Profile');
  const begin = () => fireEvent.touchStart(card, { touches: [{ clientX: 20, clientY: 20 }] });
  begin();
  fireEvent.touchMove(card, { touches: [{ clientX: 250, clientY: 25 }] });
  fireEvent.touchCancel(card);
  fireEvent.touchEnd(card);
  begin();
  fireEvent.touchEnd(card, { changedTouches: [{ clientX: 150, clientY: 300 }] });
  expect(mockSave).not.toHaveBeenCalled();
  begin();
  fireEvent.touchEnd(card, { changedTouches: [{ clientX: 250, clientY: 25 }] });
  await tick();
  expect(mockSave).toHaveBeenCalledTimes(1);
  expect(mockSave.mock.calls[0][0].action).toBe('like');
});

test('switching accounts in mid-swipe cannot remove the new student’s card or display old errors', async () => {
  let finish!: (value: object) => void;
  mockSave.mockReturnValueOnce(new Promise(r => { finish = r; }));
  const view = render(<Home />);
  await screen.findByText('Asha');
  like();
  mockViewer.id = 'another';
  await act(async () => { view.rerender(<Home />); });
  await act(async () => { finish({ error: new Error('offline') }); });
  await tick();
  expect(screen.getByText('Asha')).toBeVisible();
  expect(screen.queryByRole('alert')).toBeNull();
});
