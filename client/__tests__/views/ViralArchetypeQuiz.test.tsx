import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ViralArchetypeQuiz } from '../../src/components/ViralArchetypeQuiz';
import { personalityTypes } from '../../src/seo/data/personalityTypes';
import { stories } from '../../src/seo/data/campusStories';
import { blogPosts } from '../../src/data/blogPosts';

const choices: Record<string, string> = {
  I: 'A quiet break', E: 'Find my people', S: 'What we can do today', N: 'What we could invent',
  T: 'Agree on criteria', F: 'Hear both stories', J: 'Set the itinerary', P: 'See where we end up'
};

test.each(personalityTypes)('$code has a reachable quiz result and a public guide', type => {
  const complete = jest.fn();
  render(<ViralArchetypeQuiz onComplete={complete} />);
  for (const letter of type.code) fireEvent.click(screen.getByText(choices[letter]));
  expect(complete).toHaveBeenCalledTimes(1);
  expect(complete).toHaveBeenCalledWith(type);
  expect(screen.getByRole('link', { name: /Read my guide/ })).toHaveAttribute('href', '/vibe/' + type.code.toLowerCase());
  expect(blogPosts.some(p => p.slug === stories[type.code].guide && p.category === 'Personality')).toBe(true);
  expect(localStorage.getItem('othrhalff_archetype')).toBe(type.code);
});

test('can change an answer and start again', () => {
  render(<ViralArchetypeQuiz />);
  fireEvent.click(screen.getByText(choices.I));
  fireEvent.click(screen.getByText('Back'));
  for (const letter of 'ENFP') fireEvent.click(screen.getByText(choices[letter]));
  expect(screen.getByText(/ENFP ·/)).toBeInTheDocument();
  fireEvent.click(screen.getByText('Take it again'));
  expect(screen.getByText('Question 1 of 4')).toBeInTheDocument();
});
