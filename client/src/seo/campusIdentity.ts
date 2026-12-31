import { campusList, type CampusData } from './data/campuses';

// These are the university labels saved by the original college picker.
const pickerNames: Record<string, string> = {
  'amity-raipur': 'Amity University, Raipur',
  'nit-raipur': 'National Institute of Technology (NIT), Raipur',
  'iim-raipur': 'Indian Institute of Management (IIM), Raipur',
  'iit-bhilai': 'Indian Institute of Technology (IIT), Bhilai',
  'iiit-naya-raipur': 'International Institute of Information Technology (IIIT), Naya Raipur',
  'hnlu-raipur': 'Hidayatullah National Law University (HNLU), Raipur',
  'aiims-raipur': 'All India Institute of Medical Sciences (AIIMS), Raipur',
  'prsu-raipur': 'Pt. Ravishankar Shukla University (PRSU), Raipur',
  'csvtu-bhilai': 'Chhattisgarh Swami Vivekanand Technical University (CSVTU), Bhilai',
  'ggu-bilaspur': 'Guru Ghasidas Vishwavidyalaya (GGU), Bilaspur',
  'itm-university-raipur': 'ITM University, Raipur',
  'mats-university': 'MATS University, Raipur',
  'op-jindal-university-raigarh': 'OP Jindal University, Raigarh',
  'delhi-university': 'University of Delhi',
};

function names(campus: CampusData) {
  const { name, shortName, slug } = campus;
  return Array.from(new Set([name, shortName, slug, name.replace(/\s+\([^)]+\)$/, ''), pickerNames[slug]].filter(Boolean)));
}

const normalize = (label: string) => label.trim().toLowerCase().replace(/[’']/g, '').replace(/[\s,.()-]+/g, ' ');
const byName = new Map<string, CampusData | null>();
for (const campus of campusList) {
  for (const label of names(campus)) {
    const key = normalize(label);
    const previous = byName.get(key);
    // Ambiguous initials such as DU cannot safely identify a campus.
    byName.set(key, previous === undefined || previous === campus ? campus : null);
  }
}

export function campusForPost(university?: string | null) {
  return byName.get(normalize((university ?? '').split('|')[0])) ?? null;
}

export function postPath(university: string | null | undefined, id: string) {
  return '/tea/' + (campusForPost(university)?.slug ?? 'global') + '/' + encodeURIComponent(id);
}

// PostgREST reserves commas and parentheses. Only use labels from our own directory,
// matching the full field or an exact college followed by the department separator.
export function campusPostFilter(slug: string) {
  const campus = campusList.find(item => item.slug === slug);
  if (!campus) return null;
  const labels = names(campus).filter(label => campusForPost(label) === campus);
  return labels.flatMap(label => [
    'university.ilike."' + label + '"',
    'university.ilike."' + label + '|*"',
  ]).join(',');
}
