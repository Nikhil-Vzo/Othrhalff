import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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

describe('quiz invitations', () => {
  const url = 'https://www.othrhalff.in/vibe?utm_source=student&utm_medium=referral&utm_campaign=campus_quiz#quiz';
  const writeText = jest.fn();
  beforeEach(() => {
    window.gtag = jest.fn();
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: writeText.mockReset() } });
    render(<ViralArchetypeQuiz />);
    for (const letter of 'ENFP') fireEvent.click(screen.getByText(choices[letter]));
    expect(window.gtag).toHaveBeenCalledWith('event', 'quiz_complete', {});
    expect(screen.getByRole('link', { name: /Meet students/ })).toHaveAttribute('href', '/login');
  });
  afterEach(() => {
    Reflect.deleteProperty(window, 'gtag');
    Reflect.deleteProperty(navigator, 'share');
    Reflect.deleteProperty(navigator, 'clipboard');
  });
  test('copies a public invite without answers or user data', async () => {
    fireEvent.click(screen.getByText('Challenge a friend'));
    expect(await screen.findByText('Quiz link copied')).toBeVisible();
    expect(writeText).toHaveBeenCalledWith(url);
    expect(window.gtag).toHaveBeenCalledWith('event', 'share', { method: 'clipboard', content_type: 'campus_quiz' });
  });
  test('canceling native sharing does not copy or count a share', async () => {
    navigator.share = jest.fn().mockRejectedValue(new DOMException('Canceled', 'AbortError'));
    fireEvent.click(screen.getByText('Challenge a friend'));
    await waitFor(() => expect(navigator.share).toHaveBeenCalledWith(expect.objectContaining({ url })));
    expect(writeText).not.toHaveBeenCalled();
    expect(window.gtag).toHaveBeenCalledTimes(1);
  });
  test('blocked clipboard leaves a selectable URL', async () => {
    writeText.mockRejectedValueOnce(new Error('Blocked'));
    fireEvent.click(screen.getByText('Challenge a friend'));
    expect(await screen.findByLabelText('Copy quiz invite')).toHaveValue(url);
    expect(window.gtag).toHaveBeenCalledTimes(1);
  });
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
