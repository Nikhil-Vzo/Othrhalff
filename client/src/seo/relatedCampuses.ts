import { campusList, type CampusData } from './data/campuses';

// Location strings run from the most specific place to the broadest region.
const locations = new Map(campusList.map(c => [c.slug, c.location.toLowerCase().split(/,\s*/)]));

export function relatedCampuses(campus: CampusData, limit: number) {
  const country = campusList.filter(c => c.country === campus.country);
  const index = country.findIndex(c => c.slug === campus.slug);
  if (index < 0 || country.length < 2 || limit < 1) return [];

  // Keep a circular next link even in regions with more campuses than link slots.
  // Otherwise a short list of popular schools receives almost every incoming link.
  const [next, ...others] = [...country.slice(index + 1), ...country.slice(0, index)];
  const places = locations.get(campus.slug)!;
  const relevance = (item: CampusData) => {
    const other = locations.get(item.slug)!;
    if (other[0] === places[0]) return 2;
    return other.some(place => places.includes(place) && place !== campus.country.toLowerCase()) ? 1 : 0;
  };
  const byLocation = (a: CampusData, b: CampusData) => relevance(b) - relevance(a);
  return [next, ...others.sort(byLocation).slice(0, limit - 1)].sort(byLocation);
}
