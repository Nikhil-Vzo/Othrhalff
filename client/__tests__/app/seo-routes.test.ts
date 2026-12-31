/** @jest-environment node */
import { NextRequest } from 'next/server';
import { middleware } from '../../middleware';
import { generateStaticParams } from '../../app/compatibility/[slug]/page';
import { calculateCompatibility, personalityTypes } from '../../src/seo/data/personalityTypes';
import { pairing } from '../../src/data/vibeQuiz';
import { campusList } from '../../src/seo/data/campuses';
import { relatedCampuses } from '../../src/seo/relatedCampuses';
import { campusForPost, campusPostFilter, postPath } from '../../src/seo/campusIdentity';
import { CHHATTISGARH_COLLEGES } from '../../src/constants';

jest.mock('../../src/seo/views/CompatibilityView', () => ({ CompatibilityView: () => null }));

const route = (path: string) => middleware(new NextRequest('http://localhost' + path));

test('all 256 inputs resolve to the 136 published pairs, with one score and no redirect chain', async () => {
  const generated = await generateStaticParams();
  const paths = new Set(generated.map(p => '/compatibility/' + p.slug));
  expect(paths.size).toBe(136);
  expect(generated).toHaveLength(paths.size);
  let redirects = 0;
  for (const { code: a } of personalityTypes) {
    for (const { code: b } of personalityTypes) {
      const canonical = pairing(a, b);
      expect(paths.has(canonical)).toBe(true);
      expect(calculateCompatibility(a, b)).toEqual(calculateCompatibility(b, a));
      const path = '/compatibility/' + a.toLowerCase() + '-and-' + b.toLowerCase();
      const result = route(path + '?utm_source=student');
      if (path === canonical) {
        expect(result.headers.get('location')).toBeNull();
      } else {
        redirects++;
        expect(result.status).toBe(308);
        expect(result.headers.get('location')).toBe('http://localhost' + canonical + '?utm_source=student');
      }
    }
  }
  expect(redirects).toBe(120);
});

test('shared uppercase and legacy quiz links preserve other query parameters', () => {
  for (const path of ['/vibe/INFP?ref=test', '/vibe?type=INFP&ref=test']) {
    expect(route(path).headers.get('location')).toBe('http://localhost/vibe/infp?ref=test');
  }
  expect(route('/compatibility/INFP-and-INFJ').headers.get('location')).toBe('http://localhost/compatibility/infj-and-infp');
  expect(route('/compatibility/FAKE-and-INFP').headers.get('location')).toBeNull();
});

test.each([8, 12])('campus suggestions of size %i include every eligible school and never link to themselves', count => {
  const referenced = new Set<string>();
  for (const campus of campusList) {
    const others = relatedCampuses(campus, count);
    expect(others.length).toBeLessThanOrEqual(count);
    expect(new Set(others).size).toBe(others.length);
    for (const other of others) {
      expect(other.country).toBe(campus.country);
      expect(other.slug).not.toBe(campus.slug);
      referenced.add(other.slug);
    }
  }
  for (const campus of campusList) {
    if (campusList.some(other => other.country === campus.country && other !== campus)) {
      expect(referenced.has(campus.slug)).toBe(true);
    }
  }
});

test('every directory and launch-campus label resolves to its own board with or without a department', () => {
  for (const campus of campusList) {
    expect(campusForPost(campus.name)).toBe(campus);
    expect(postPath(campus.name + '|Arts', '123')).toBe('/tea/' + campus.slug + '/123');
    const filter = campusPostFilter(campus.slug);
    expect(filter).toContain('university.ilike."' + campus.name + '|*"');
    expect(filter).not.toMatch(/ilike\."?[%*]/);
  }
  for (const college of CHHATTISGARH_COLLEGES.filter(name => name !== 'Other')) {
    const campus = campusForPost(college + '|General');
    expect(campus).not.toBeNull();
    expect(campusPostFilter(campus!.slug)).toContain('"' + college + '|*"');
  }
});

test('similar city names, ambiguous initials and unknown schools never claim an unrelated board', () => {
  expect(postPath('Amity University, Raipur|Arts', 'sample')).toBe('/tea/amity-raipur/sample');
  expect(postPath('Amity University Noida|Arts', 'sample')).toBe('/tea/amity-noida/sample');
  expect(postPath('DU|General', 'sample')).toBe('/tea/global/sample');
  expect(campusPostFilter('delhi-university')).not.toContain('"DU|*"');
  expect(campusForPost('University of Dhaka (DU)')?.slug).toBe('dhaka-university');
  expect(campusForPost('Unlisted University|DU')).toBeNull();
  expect(campusPostFilter('not-a-board')).toBeNull();
  expect(postPath(undefined, 'a/b')).toBe('/tea/global/a%2Fb');
});
