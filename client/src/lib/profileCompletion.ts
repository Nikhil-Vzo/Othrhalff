import type { UserProfile } from '../types';
import { profileAge } from './profileAge';

export function profileCompletion(user: UserProfile) {
  const fields = {
    photo: user.avatar?.trim(),
    name: user.realName?.trim(),
    age: profileAge(user),
    gender: user.gender?.trim(),
    college: user.university?.trim(),
    course: user.branch?.trim(),
    year: user.year?.trim(),
    'looking for': user.lookingFor?.some(value => value.trim()),
    interests: user.interests?.some(value => value.trim()),
    bio: user.bio?.trim(),
    username: user.username?.trim()
  };
  const missing = Object.entries(fields).filter(([, filled]) => !filled).map(([label]) => label);
  return { missing, percent: Math.round(100 * (1 - missing.length / Object.keys(fields).length)) };
}
