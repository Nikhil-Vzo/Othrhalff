import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ProfileReminder } from '../../src/components/ProfileReminder';
import { mapProfileToAppUser } from '../../src/context/AuthContext';
import { Profile } from '../../src/views/Profile';
import { Onboarding } from '../../src/views/Onboarding';
import { AuthProvider } from '../../src/context/AuthContext';
import { authService } from '../../src/services/auth';
import { isProfileComplete } from '../../src/lib/profileHelper';

const mockRouter = { replace: jest.fn(), push: jest.fn() };
jest.mock('next/navigation', () => ({ useParams: () => ({}), useRouter: () => mockRouter }));
jest.mock('../../src/lib/db', () => ({ db: {} }));
jest.mock('../../src/services/pushNotifications', () => ({}));
jest.mock('../../src/components/ForceLogoutCountdown', () => () => null);

const mockUser = { id: 'student', email: 'student@example.test', user_metadata: { full_name: 'Ashi', picture: '/avatar.png' } };
const mockSession = jest.fn();
const mockGetUser = jest.fn();
const mockRead = jest.fn();
const mockUpdate = jest.fn();
const mockInsert = jest.fn();
const mockBootstrap = jest.fn();
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: () => mockSession(),
      getUser: () => mockGetUser(),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: jest.fn() } } })
    },
    from: () => ({
      select() { return this; },
      eq() { return this; },
      maybeSingle: () => mockRead(),
      update: (payload: unknown) => {
        const filters: Record<string, string | null> = {};
        const execute = () => mockUpdate(payload, filters);
        return {
          eq(key: string, value: string) { filters[key] = value; return this; },
          is(key: string, value: null) { filters[key] = value; return this; },
          select: () => ({ single: execute, maybeSingle: execute })
        };
      },
      upsert: (payload: unknown, options: unknown) => mockBootstrap(payload, options),
      insert: (payload: unknown) => ({ select: () => ({ single: () => mockInsert(payload) }) })
    })
  }
}));

const initial = {
  id: mockUser.id, real_name: 'Campus Student', university: 'Global', branch: 'General',
  year: '1st Year', gender: 'Other', dob: '2002-01-01', bio: 'Existing bio', interests: ['Art'],
  university_email: mockUser.email, anonymous_id: 'User#1234', updated_at: '2026-01-02T03:04:05.123456+00:00'
};
const full = { ...initial, real_name: 'Ashi', university: 'My College', branch: 'Design', dob: '2001-03-09' };
function mount() { return render(<AuthProvider><Onboarding /></AuthProvider>); }
function enter(label: RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
function click(name: string) { fireEvent.click(screen.getByRole('button', { name })); }
async function about() {
  await screen.findByText('About you');
  enter(/Display name/, 'Alex');
  enter(/^Age$/, '21');
  click('Female');
  click('Continue');
}
function campus() {
  enter(/College/, '  My College  ');
  enter(/Field of study/, 'Robotics');
  enter(/Year/, '2nd Year');
  click('Study Partner');
}
beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  window.scrollTo = jest.fn();
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  mockSession.mockResolvedValue({ data: { session: { user: mockUser } } });
  mockGetUser.mockResolvedValue({ data: { user: mockUser } });
  mockRead.mockResolvedValue({ data: initial });
  mockUpdate.mockImplementation(async fields => ({ data: { ...initial, ...fields } }));
  mockBootstrap.mockResolvedValue({ error: null });
});

test('Google prefill, explicit gender and college, custom university, no optional fields overwritten', async () => {
  mount();
  await screen.findByText('About you');
  expect(screen.getByLabelText(/Display name/)).toHaveValue('Ashi');
  expect(screen.getByAltText('Profile')).toHaveAttribute('src', '/avatar.png');
  expect(screen.getByText('Male')).toHaveAttribute('aria-pressed', 'false');
  enter(/^Age$/, '21');
  click('Continue');
  expect(screen.getByRole('alert')).toHaveTextContent('gender');
  click('Female');
  click('Continue');
  expect(screen.getByLabelText(/College/)).toHaveValue('');
  expect(screen.getByLabelText(/Year/)).toHaveValue('');
  click('Enter OthrHalff');
  expect(screen.getByRole('alert')).toHaveTextContent('college');
  campus();
  click('Enter OthrHalff');
  await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/home'));
  expect(mockUpdate).toHaveBeenCalledTimes(1);
  expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({
    real_name: 'Ashi', age: 21, university: 'My College', looking_for: ['Study Partner'], branch: 'Robotics'
  }), { id: mockUser.id, updated_at: initial.updated_at });
  const fields = mockUpdate.mock.calls[0][0];
  for (const name of ['dob', 'id', 'bio', 'username', 'interests', 'is_admin', 'is_verified', 'university_email']) {
    expect(fields).not.toHaveProperty(name);
  }
  expect(authService.getCurrentUser()).toMatchObject({ interests: ['Art'], bio: 'Existing bio' });
  expect(sessionStorage.length).toBe(0);
});

test('magic-link account without metadata gets a safe default and creates a missing row only for its ID', async () => {
  const user = { ...mockUser, user_metadata: {} };
  mockSession.mockResolvedValue({ data: { session: { user } } });
  mockGetUser.mockResolvedValue({ data: { user } });
  mockRead.mockResolvedValue({ data: null });
  mockUpdate.mockResolvedValue({ data: null });
  mockInsert.mockImplementation(async fields => ({ data: fields }));
  mount();
  await about();
  campus();
  click('Enter OthrHalff');
  await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/home'));
  expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
    id: user.id, university_email: user.email, avatar: expect.any(String)
  }));
  expect(mockBootstrap).toHaveBeenCalledWith(expect.anything(), { onConflict: 'id', ignoreDuplicates: true });
});

test('existing complete accounts bypass setup without writing to Supabase', async () => {
  mockRead.mockResolvedValue({ data: full });
  mount();
  await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/home'));
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(mockInsert).not.toHaveBeenCalled();
  expect(mockBootstrap).not.toHaveBeenCalled();
});

test('an established student with a birthday only fills in their course', async () => {
  const legacy = { ...full, branch: null, age: null, year: '3rd Year', looking_for: ['Study Partner'] };
  mockRead.mockResolvedValue({ data: legacy });
  mockUpdate.mockImplementation(async fields => ({ data: { ...legacy, ...fields } }));
  window.gtag = jest.fn();
  mount();
  await screen.findByText('Welcome back');
  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(screen.queryByLabelText(/^Age$/)).toBeNull();
  expect(screen.queryByLabelText(/Display name/)).toBeNull();
  expect(screen.queryByLabelText(/Year/)).toBeNull();
  expect(screen.getByLabelText(/Field of study/)).toHaveValue('');
  enter(/Field of study/, 'General');
  click('Save and continue');
  expect(screen.getByRole('alert')).toHaveTextContent('field of study');
  expect(mockUpdate).not.toHaveBeenCalled();
  enter(/Field of study/, ' Design ');
  click('Save and continue');
  await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/home'));
  expect(mockUpdate).toHaveBeenCalledWith({ branch: 'Design', updated_at: expect.any(String) },
    { id: legacy.id, updated_at: legacy.updated_at });
  expect(authService.getCurrentUser()).toMatchObject({
    age: null, dob: legacy.dob, interests: legacy.interests, lookingFor: legacy.looking_for, year: legacy.year
  });
  expect(mockInsert).not.toHaveBeenCalled();
  expect(window.gtag).not.toHaveBeenCalledWith('event', 'onboarding_complete', {});
  Reflect.deleteProperty(window, 'gtag');
});

test('a returning student with only interests as evidence must also supply an adult age', async () => {
  const legacy = { ...full, branch: '', age: null, dob: null, bio: '', looking_for: [], interests: ['Coding'] };
  mockRead.mockResolvedValue({ data: legacy });
  mockUpdate.mockImplementation(async fields => ({ data: { ...legacy, ...fields } }));
  mount();
  await screen.findByText('Welcome back');
  expect(screen.getByLabelText(/^Age$/)).toHaveValue('');
  expect(screen.queryByLabelText(/College/)).toBeNull();
  expect(screen.queryByText('Gender')).toBeNull();
  enter(/Field of study/, 'Design');
  enter(/^Age$/, '17');
  click('Save and continue');
  expect(screen.getByRole('alert')).toHaveTextContent('18');
  expect(mockUpdate).not.toHaveBeenCalled();
  enter(/^Age$/, '20');
  click('Save and continue');
  await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/home'));
  expect(mockUpdate).toHaveBeenCalledWith({ branch: 'Design', age: 20, updated_at: expect.any(String) },
    { id: legacy.id, updated_at: legacy.updated_at });
  expect(mockInsert).not.toHaveBeenCalled();
  expect(authService.getCurrentUser()).toMatchObject({ age: 20, branch: 'Design', interests: ['Coding'] });
});

test.each([
  { real_name: null }, { real_name: 'Campus Student' }, { branch: 'General' }, { university: 'Global' },
  { gender: '' }, { dob: '2002-01-01', bio: '', interests: [] }
])('regular setup remains required with incomplete evidence %j', async overrides => {
  mockRead.mockResolvedValue({ data: { ...full, branch: null, ...overrides } });
  mount();
  await screen.findByText('About you');
  expect(screen.queryByText('Welcome back')).toBeNull();
});

test('a returning student cannot recreate a deleted profile from partial answers', async () => {
  mockRead.mockResolvedValue({ data: { ...full, branch: null } });
  mount();
  await screen.findByText('Welcome back');
  mockRead.mockResolvedValue({ data: null });
  mockUpdate.mockResolvedValueOnce({ data: null });
  enter(/Field of study/, 'Design');
  click('Save and continue');
  expect(await screen.findByRole('alert')).toHaveTextContent('Refresh');
  expect(mockUpdate).toHaveBeenCalledTimes(1);
  expect(mockInsert).not.toHaveBeenCalled();
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test('a stale tab keeps the profile completed on another device and goes home', async () => {
  window.gtag = jest.fn();
  mount();
  await about();
  campus();
  const latest = { ...full, updated_at: '2026-01-02T03:05:06+00:00', real_name: 'Asha', bio: 'Latest bio' };
  mockRead.mockResolvedValue({ data: latest });
  mockUpdate.mockImplementation(async (fields, filters) => ({
    data: filters.updated_at === initial.updated_at ? null : { ...latest, ...fields }
  }));

  click('Enter OthrHalff');
  await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/home'));
  expect(mockUpdate).toHaveBeenCalledTimes(1);
  expect(mockUpdate).toHaveBeenCalledWith(expect.anything(), { id: mockUser.id, updated_at: initial.updated_at });
  expect(mockInsert).not.toHaveBeenCalled();
  expect(authService.getCurrentUser()).toMatchObject({ realName: 'Asha', branch: 'Design', bio: 'Latest bio' });
  expect(sessionStorage.length).toBe(0);
  expect(window.gtag).not.toHaveBeenCalledWith('event', 'onboarding_complete', {});
  Reflect.deleteProperty(window, 'gtag');
});

test('a missing profile bootstrapped during setup can still be completed in one submission', async () => {
  mockRead.mockResolvedValue({ data: null });
  mount();
  await about();
  campus();
  mockRead.mockResolvedValue({ data: initial });
  mockUpdate.mockResolvedValueOnce({ data: null });
  click('Enter OthrHalff');
  await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/home'));
  expect(mockUpdate).toHaveBeenNthCalledWith(1, expect.anything(), { id: mockUser.id, updated_at: null });
  expect(mockUpdate).toHaveBeenNthCalledWith(2, expect.anything(), { id: mockUser.id, updated_at: initial.updated_at });
  expect(mockInsert).not.toHaveBeenCalled();
  expect(authService.getCurrentUser()).toMatchObject({ realName: 'Alex', branch: 'Robotics' });
});

test('a concurrent insert wins even if the original profile was missing', async () => {
  mockRead.mockResolvedValue({ data: null });
  mount();
  await about();
  campus();
  mockUpdate.mockResolvedValueOnce({ data: null });
  mockInsert.mockImplementationOnce(async () => {
    mockRead.mockResolvedValue({ data: full });
    return { error: { code: '23505' } };
  });
  click('Enter OthrHalff');
  await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/home'));
  expect(mockInsert).toHaveBeenCalledTimes(1);
  expect(mockUpdate).toHaveBeenCalledTimes(1);
  expect(authService.getCurrentUser()).toMatchObject({ realName: 'Ashi', branch: 'Design' });
});

test('a failed read after a conflicting save keeps the draft and never attempts an insert', async () => {
  mount();
  await about();
  campus();
  mockUpdate.mockResolvedValueOnce({ data: null });
  mockRead.mockResolvedValueOnce({ error: { message: 'offline' } });
  click('Enter OthrHalff');
  await screen.findByRole('alert');
  expect(mockInsert).not.toHaveBeenCalled();
  expect(mockRouter.replace).not.toHaveBeenCalled();
  expect(screen.getByLabelText(/Field of study/)).toHaveValue('Robotics');
});

test('incomplete accounts retain custom entries across back and refresh', async () => {
  mockRead.mockResolvedValue({ data: { ...initial, university: 'Saved Institute' } });
  const view = mount();
  await about();
  expect(screen.getByLabelText(/College/)).toHaveValue('Saved Institute');
  campus();
  click('Back to your details');
  expect(screen.getByLabelText(/Display name/)).toHaveValue('Alex');
  click('Continue');
  view.unmount();
  mount();
  await screen.findByText('Your campus');
  expect(screen.getByLabelText(/Field of study/)).toHaveValue('Robotics');
  expect(screen.getByText('Study Partner')).toHaveAttribute('aria-pressed', 'true');
});

test('failed save stays on the form, duplicate submissions are ignored, retry succeeds', async () => {
  window.gtag = jest.fn();
  mockUpdate.mockResolvedValueOnce({ error: { message: 'Offline' } });
  mount();
  await about();
  campus();
  const button = screen.getByRole('button', { name: 'Enter OthrHalff' });
  fireEvent.click(button);
  fireEvent.click(button);
  expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t save');
  expect(mockUpdate).toHaveBeenCalledTimes(1);
  expect(mockInsert).not.toHaveBeenCalled();
  expect(mockRouter.replace).not.toHaveBeenCalled();
  expect(isProfileComplete(authService.getCurrentUser())).toBe(false);
  expect(window.gtag).not.toHaveBeenCalledWith('event', 'onboarding_complete', {});
  click('Enter OthrHalff');
  await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/home'));
  expect(window.gtag).toHaveBeenCalledWith('event', 'onboarding_complete', {});
  Reflect.deleteProperty(window, 'gtag');
});

test('an account change during setup cannot save the previous draft', async () => {
  mount();
  await about();
  campus();
  mockGetUser.mockResolvedValue({ data: { user: { ...mockUser, id: 'different' } } });
  click('Enter OthrHalff');
  await screen.findByRole('alert');
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(mockInsert).not.toHaveBeenCalled();
});

test('a failed profile read offers retry and never bootstraps a replacement', async () => {
  mockRead.mockResolvedValueOnce({ data: initial }).mockResolvedValueOnce({ error: { message: 'offline' } });
  mount();
  await screen.findByText('Try again');
  expect(mockBootstrap).not.toHaveBeenCalled();
  mockRead.mockResolvedValue({ data: initial });
  click('Try again');
  await screen.findByText('About you');
});

test.each(['17', '121', 'abc', '2.5', ''])('invalid age %s cannot advance', async value => {
  mount();
  await screen.findByText('About you');
  expect(screen.queryByLabelText(/Date of birth/)).toBeNull();
  enter(/^Age$/, value);
  click('Female');
  click('Continue');
  expect(screen.getByRole('alert')).toHaveTextContent('18');
  expect(mockUpdate).not.toHaveBeenCalled();
});


test('optional details can be added later with one profile update', async () => {
  mockRead.mockResolvedValue({ data: { ...full, avatar: '/avatar.png', looking_for: ['Study Partner'], interests: [], bio: '' } });
  render(<AuthProvider><Profile /></AuthProvider>);
  await screen.findByText('Complete your profile');
  expect(screen.getByText(/Still to add/)).toHaveTextContent('interests, bio, username');
  expect(screen.getByText('Finish your profile')).toBeInTheDocument();
  click('Edit Profile Details');
  enter(/^Age$/, '32');
  enter(/Username/, 'ashi123');
  fireEvent.change(screen.getByPlaceholderText(/Write something about yourself/), { target: { value: 'I write music' } });
  fireEvent.click(screen.getByText('#Coding'));
  click('Save Changes');
  await waitFor(() => expect(mockUpdate).toHaveBeenCalledTimes(1));
  expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({
    age: 32, username: 'ashi123', interests: ['Coding'], bio: 'I write music', looking_for: ['Study Partner']
  }), { id: mockUser.id });
  await screen.findByText('Edit Profile Details');
  expect(screen.queryByText('Complete your profile')).toBeNull();
  expect(screen.queryByText('Finish your profile')).toBeNull();
});

test('age-only accounts skip setup and retain the legacy birthday fallback', async () => {
  expect(isProfileComplete({ ...full, dob: null, age: 17 })).toBe(false);
  expect(isProfileComplete({ ...full, dob: null, age: 18 })).toBe(true);
  mockRead.mockResolvedValue({ data: { ...full, dob: null, age: 19 } });
  mount();
  await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/home'));
  expect(mockUpdate).not.toHaveBeenCalled();
});

test('progress follows the current step, including validation and back navigation', async () => {
  mount();
  const bar = await screen.findByRole('progressbar', { name: 'Profile setup' });
  expect(bar).toHaveTextContent('1 of 2');
  enter(/^Age$/, '17');
  click('Continue');
  expect(bar).toHaveAttribute('aria-valuenow', '1');
  await about();
  expect(bar).toHaveTextContent('2 of 2');
  campus();
  click('Back to your details');
  expect(bar).toHaveTextContent('1 of 2');
  expect(screen.getByLabelText(/^Age$/)).toHaveValue('21');
});

test('reminder opens the editor and dismissals are per account', () => {
  const user = mapProfileToAppUser({ ...full, avatar: '/photo.jpg', looking_for: ['Study Partner'] });
  const { rerender } = render(<ProfileReminder key={user.id} user={user} />);
  fireEvent.click(screen.getByText('Finish your profile'));
  expect(mockRouter.push).toHaveBeenCalledWith('/profile#complete');
  click('Dismiss profile reminder');
  expect(screen.queryByText('Finish your profile')).toBeNull();
  rerender(<ProfileReminder key="second" user={{ ...user, id: 'second' }} />);
  expect(screen.getByText('Finish your profile')).toBeInTheDocument();
  rerender(<ProfileReminder key="second" user={{ ...user, id: 'second', username: 'student2', isVerified: false }} />);
  expect(screen.queryByText('Finish your profile')).toBeNull();
  rerender(<ProfileReminder key={user.id} user={user} />);
  expect(screen.queryByText('Finish your profile')).toBeNull();
});

test('the Home shortcut opens the profile editor with outstanding fields', async () => {
  window.history.replaceState({}, '', '/profile#complete');
  mockRead.mockResolvedValue({ data: { ...full, avatar: '/photo.jpg', looking_for: ['Study Partner'] } });
  render(<AuthProvider><Profile /></AuthProvider>);
  await screen.findByLabelText(/Username/);
  expect(screen.getByText(/Still to add/)).toHaveTextContent('username');
  expect(window.location.hash).toBe('');
  expect(mockUpdate).not.toHaveBeenCalled();
});
