export function validAge(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 18 && value <= 120;
}

// New profiles report age directly. Legacy profiles keep their birthday rollover.
export function profileAge(profile: { age?: number | null; dob?: string | null }, today = new Date()) {
  if (validAge(profile.age)) return profile.age;
  const dob = profile.dob?.trim();
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const birth = new Date(dob);
  if (!Number.isFinite(birth.getTime()) || birth.toISOString().slice(0, 10) !== dob) return null;
  const month = today.getMonth() - birth.getUTCMonth();
  const beforeBirthday = month < 0 || (month === 0 && today.getDate() < birth.getUTCDate());
  const years = today.getFullYear() - birth.getUTCFullYear() - Number(beforeBirthday);
  return validAge(years) ? years : null;
}
