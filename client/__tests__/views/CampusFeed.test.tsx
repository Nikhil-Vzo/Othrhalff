import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Home } from '../../src/views/Home';
import { supabase } from '../../src/lib/supabase';

jest.mock('next/navigation', () => {
  const router = { push: jest.fn(), replace: jest.fn() };
  return { useRouter: () => router, useSearchParams: () => new URLSearchParams() };
});
jest.mock('../../src/context/AuthContext', () => {
  const currentUser = { id: 'test', university: 'Test College', interests: ['Music'] };
  return { useAuth: () => ({ currentUser, needsOnboarding: true }) };
});
jest.mock('../../src/context/NotificationContext', () => ({
  useNotifications: () => ({ unreadCount: 0 })
}));
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: { getUser: async () => ({ data: { user: { id: 'test' } } }) },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
    rpc: jest.fn(() => ({ abortSignal: async () => ({ status: 200, data: [] }) }))
  }
}));

beforeEach(() => {
  jest.clearAllMocks();
  sessionStorage.clear();
  localStorage.clear();
  localStorage.setItem('hasSeenSwipeTutorial', 'true');
});

test('an empty campus offers a direct switch to other colleges', async () => {
  render(<Home />);
  const explore = await screen.findByRole('button', { name: 'Explore Global' });
  expect(screen.getByText(/No new profiles at Test College/)).toBeInTheDocument();
  fireEvent.click(explore);
  await screen.findByText('You’re all caught up');
  expect(supabase.rpc).toHaveBeenLastCalledWith('get_potential_matches', expect.objectContaining({ match_mode: 'global' }));
});

test('request failures offer retry instead of claiming campus is empty', async () => {
  (supabase.rpc as jest.Mock).mockReturnValueOnce({ abortSignal: async () => ({ status: 500, error: {} }) });
  render(<Home />);
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
  await screen.findByRole('button', { name: 'Explore Global' });
});

test('Global shows the college and prioritizes shared interests', async () => {
  render(<Home />);
  const explore = await screen.findByRole('button', { name: 'Explore Global' });
  // Low decks prefetch immediately. Return the same eligible rows on refresh.
  const page = { abortSignal: async () => ({ status: 200, data: [
    { id: 'other', dob: '2001-07-09', branch: 'Design', real_name: 'Sam', university: 'Other College', interests: ['Coding'] },
    { id: 'shared', age: 21, branch: 'Design', real_name: 'Jess', university: 'Music College', interests: ['Music'] }
  ] }) };
  (supabase.rpc as jest.Mock).mockReturnValueOnce(page).mockReturnValueOnce(page);
  fireEvent.click(explore);
  await screen.findByText('Music College');
  expect(screen.getByText('21')).toBeInTheDocument();
  expect(screen.getByText(/Jess/)).toBeInTheDocument();
});
