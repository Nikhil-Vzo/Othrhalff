// Keep the URL convention available to middleware without importing the type profiles.
export function orderedTypeCodes(a: string, b: string) {
  return [a.trim().toUpperCase(), b.trim().toUpperCase()].sort();
}

export function compatibilitySlug(a: string, b: string) {
  return orderedTypeCodes(a, b).join('-and-').toLowerCase();
}
