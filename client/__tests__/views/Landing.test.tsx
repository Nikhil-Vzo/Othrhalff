import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { Landing } from '../../src/views/Landing';
import { growthEvent } from '../../src/utils/growth';

const mockRouter = { push: jest.fn(), replace: jest.fn() };
const mockSession = { isAuthenticated: false, isLoading: false, needsOnboarding: false };
jest.mock('next/navigation', () => ({ useRouter: () => mockRouter }));
jest.mock('../../src/context/AuthContext', () => ({ useAuth: () => mockSession }));
jest.mock('../../src/components/Footer', () => ({ Footer: () => null }));
jest.mock('../../src/utils/growth', () => ({ growthEvent: jest.fn() }));

const campuses = [
  { name: 'King’s College London', shortName: 'KCL', country: 'United Kingdom' as const, location: 'London', slug: 'kcl' },
  { name: 'KIIT University', shortName: 'KIIT', country: 'India' as const, location: 'Bhubaneswar', slug: 'kiit-university' },
];

beforeEach(() => {
  jest.clearAllMocks();
  mockSession.isAuthenticated = false;
  mockSession.needsOnboarding = false;
});

test('visitors can join or log in from the landing page', () => {
  render(<Landing campuses={campuses} />);
  for (const name of ['Join for free', 'Log in', 'Join OthrHalff']) {
    fireEvent.click(screen.getByRole('button', { name }));
    expect(mockRouter.push).toHaveBeenLastCalledWith('/login');
  }
  expect(mockRouter.push).toHaveBeenCalledTimes(3);
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test.each([false, true])('signed-in visitors go to their next screen when onboarding is %s', needsOnboarding => {
  mockSession.isAuthenticated = true;
  mockSession.needsOnboarding = needsOnboarding;
  render(<Landing campuses={campuses} />);
  expect(mockRouter.replace).toHaveBeenCalledWith(needsOnboarding ? '/onboarding' : '/home');
});

test('campus finder offers a direct directory link and filters without sending the search text', () => {
  render(<Landing campuses={campuses} />);
  const finder = screen.getByRole('link', { name: 'Find my campus' });
  expect(finder).toHaveAttribute('href', '/campus');
  const modal = screen.getByRole('dialog', { hidden: true }) as HTMLDialogElement;
  modal.showModal = () => { modal.open = true; };
  fireEvent.click(finder);
  const dialog = within(modal);
  const search = dialog.getByRole('searchbox');
  expect(search).toHaveFocus();
  fireEvent.change(search, { target: { value: "king's" } });
  expect(dialog.getByText('King’s College London').closest('a')).toHaveAttribute('href', '/campus/kcl');
  expect(dialog.queryByText('KIIT University')).toBeNull();
  fireEvent.change(search, { target: { value: 'bhubaneswar' } });
  fireEvent.keyDown(search, { key: 'ArrowDown' });
  expect(dialog.getByText('KIIT University').closest('a')).toHaveFocus();
  fireEvent.change(search, { target: { value: 'unknown campus' } });
  expect(dialog.getByRole('status')).toHaveTextContent('No matches');
  expect(dialog.getByRole('link', { name: 'All campus hubs' })).toHaveAttribute('href', '/campus');
  expect(growthEvent).toHaveBeenCalledTimes(1);
  expect(growthEvent).toHaveBeenCalledWith('campus_finder_open');
});

test('a round accepts only one guess and the next round resets the result', async () => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  render(<Landing campuses={campuses} />);
  fireEvent.click(screen.getByText('I love 8 am lectures.'));
  fireEvent.click(screen.getByText('I opened for a band.'));
  expect(await screen.findByText(/You got me!/)).toBeVisible();
  expect(growthEvent).toHaveBeenCalledTimes(1);
  expect(growthEvent).toHaveBeenCalledWith('icebreaker_play');
  fireEvent.click(screen.getByRole('button', { name: 'Next round' }));
  expect(screen.queryByText(/You got me!/)).toBeNull();
  fireEvent.click(screen.getByText('I have a twin.'));
  expect(await screen.findByText(/Nope!/)).toBeVisible();
  expect(mockRouter.push).not.toHaveBeenCalled();
});
