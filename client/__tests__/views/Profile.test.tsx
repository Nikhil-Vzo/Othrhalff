import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Profile } from '../../src/views/Profile';
import { isProfileComplete } from '../../src/lib/profileHelper';

const mockUser = {
  id: 'student', realName: 'Ashi', university: 'My College', branch: 'Design',
  age: 21, gender: 'Female', year: '2nd Year', lookingFor: ['Study Partner'],
  bio: 'I write music', interests: ['Art'], avatar: '/avatar.png'
};
const mockUpdateProfile = jest.fn();
const mockUpdate = jest.fn((_fields: Record<string, unknown>) => ({
  eq: () => ({ select: () => ({ single: async () => ({ error: null }) }) })
}));
jest.mock('next/navigation', () => ({ useParams: () => ({}), useRouter: () => ({}) }));
jest.mock('../../src/context/AuthContext', () => ({
  useAuth: () => ({ currentUser: mockUser, updateProfile: mockUpdateProfile, isLoading: false })
}));
jest.mock('../../src/lib/supabase', () => ({
  supabase: { from: () => ({ update: mockUpdate }) }
}));

function save() {
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
}

beforeEach(() => {
  jest.clearAllMocks();
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  render(<Profile />);
  fireEvent.click(screen.getByRole('button', { name: 'Edit Profile Details' }));
});

test.each([
  ['Display name', '  '],
  ['Display name', 'Campus Student'],
  ['Display name', '  campus USER  '],
  ['Branch / Major', ''],
  ['Branch / Major', 'General'],
  ['Branch / Major', ' OTHER ']
])('blocks %s set to "%s" before changing the stored or active profile', (label, value) => {
  const input = screen.getByLabelText(label);
  fireEvent.change(input, { target: { value } });
  save();
  expect(input).toHaveFocus();
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByRole('alert')).toBeVisible();
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(mockUpdateProfile).not.toHaveBeenCalled();
});

test('correcting a rejected edit saves other answers and keeps the account eligible on sign-in', async () => {
  const branch = screen.getByLabelText('Branch / Major');
  fireEvent.change(screen.getByLabelText('Display name'), { target: { value: '  Maya  ' } });
  fireEvent.change(branch, { target: { value: 'General' } });
  save();
  fireEvent.change(branch, { target: { value: '  Engineering  ' } });
  expect(screen.queryByRole('alert')).toBeNull();
  save();
  await waitFor(() => expect(mockUpdateProfile).toHaveBeenCalledTimes(1));
  expect(mockUpdate).toHaveBeenCalledTimes(1);
  const [fields] = mockUpdate.mock.calls[0];
  expect(fields).toMatchObject({ real_name: 'Maya', branch: 'Engineering' });
  expect(fields).not.toHaveProperty('university');
  expect(fields).not.toHaveProperty('age');
  expect(fields).not.toHaveProperty('dob');
  expect(isProfileComplete({ ...mockUser, ...fields })).toBe(true);
  expect(mockUpdateProfile).toHaveBeenCalledWith(expect.objectContaining({ realName: 'Maya', branch: 'Engineering' }));
});

test('editing the bio leaves the saved name, course, university and age untouched', async () => {
  fireEvent.change(screen.getByPlaceholderText(/Write something about yourself/), { target: { value: 'New bio' } });
  save();
  await waitFor(() => expect(mockUpdateProfile).toHaveBeenCalledTimes(1));
  const [fields] = mockUpdate.mock.calls[0];
  expect(fields).toMatchObject({ bio: 'New bio' });
  for (const field of ['real_name', 'branch', 'university', 'age', 'dob']) {
    expect(fields).not.toHaveProperty(field);
  }
  for (const field of ['realName', 'branch', 'university', 'age', 'dob']) {
    expect(mockUpdateProfile.mock.calls[0][0]).not.toHaveProperty(field);
  }
});
