import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ViralArchetypeQuiz } from '../../src/components/ViralArchetypeQuiz';
import { personalityTypes } from '../../src/seo/data/personalityTypes';
import { stories } from '../../src/seo/data/campusStories';
import { blogPosts } from '../../src/data/blogPosts';

import { partnerAdvice, questions, scoreQuiz } from '../../src/data/vibeQuiz';

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

function answerAs(code: string) {
  questions.forEach(({options}) => {
    const [,title] = options.find(([key]) => key.split('').every(letter => code.includes(letter)))!;
    fireEvent.click(screen.getByText(title));
    act(() => { jest.advanceTimersByTime(300); });
  });
}

test.each(personalityTypes)('$code has a reachable quiz result and a public guide', type => {
  const complete = jest.fn();
  render(<ViralArchetypeQuiz onComplete={complete} />);
  answerAs(type.code);
  expect(complete).toHaveBeenCalledTimes(1);
  expect(complete).toHaveBeenCalledWith(type);
  expect(screen.getByText(partnerAdvice[type.code])).toBeVisible();
  expect(screen.getByText(type.greenFlags[0])).toBeInTheDocument();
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
    answerAs('ENFP');
    expect(window.gtag).toHaveBeenCalledWith('event', 'quiz_complete', {});
    expect(screen.getByRole('link', { name: /Meet students/ })).toHaveAttribute('href', '/login');
  });
  afterEach(() => {
    Reflect.deleteProperty(window, 'gtag');
    Reflect.deleteProperty(navigator, 'share');
    Reflect.deleteProperty(navigator, 'clipboard');
  });
  test('copies a public invite without answers or user data', async () => {
    fireEvent.click(screen.getByText('Share quiz link'));
    expect(await screen.findByText('Quiz link copied')).toBeVisible();
    expect(writeText).toHaveBeenCalledWith(url);
    expect(window.gtag).toHaveBeenCalledWith('event', 'share', { method: 'clipboard', content_type: 'campus_quiz' });
  });
  test('canceling native sharing does not copy or count a share', async () => {
    navigator.share = jest.fn().mockRejectedValue(new DOMException('Canceled', 'AbortError'));
    fireEvent.click(screen.getByText('Share quiz link'));
    await waitFor(() => expect(navigator.share).toHaveBeenCalledWith(expect.objectContaining({ url })));
    expect(writeText).not.toHaveBeenCalled();
    expect(window.gtag).toHaveBeenCalledTimes(1);
  });
  test('blocked clipboard leaves a selectable URL', async () => {
    writeText.mockRejectedValueOnce(new Error('Blocked'));
    fireEvent.click(screen.getByText('Share quiz link'));
    expect(await screen.findByLabelText('Copy quiz invite')).toHaveValue(url);
    expect(window.gtag).toHaveBeenCalledTimes(1);
  });
});

test('can change an answer and start again', () => {
  render(<ViralArchetypeQuiz />);
  fireEvent.click(screen.getByText('A quiet break'));
  expect(screen.getByRole('button',{name:'A quiet break'})).toHaveAttribute('aria-pressed','true');
  expect(screen.getByRole('button',{name:'Chai with friends'})).toBeDisabled();
  act(() => { jest.advanceTimersByTime(300); });
  fireEvent.click(screen.getByText('Back'));
  answerAs('ENFP');
  expect(screen.getByRole('heading', {name: /ENFP ·/})).toBeInTheDocument();
  fireEvent.click(screen.getByText('Take it again'));
  expect(screen.getByText('Your turn · 1 of 8')).toBeInTheDocument();
});

test('paired answers can outweigh the first four choices', () => {
  expect(scoreQuiz(['I','S','T','J','EN','NF','FP','EP'])?.code).toBe('ENFP');
  expect(scoreQuiz(['I','S','T','J'])).toBeUndefined();
  expect(scoreQuiz(Array(8).fill('I'))).toBeUndefined();
});

test('a second player can compare answers without overwriting the first result', () => {
  const complete = jest.fn();
  render(<ViralArchetypeQuiz onComplete={complete}/>);
  answerAs('INTJ');
  fireEvent.click(screen.getByText('Pass to a friend'));
  expect(screen.getByRole('heading', { name: 'Friend’s turn' })).toBeVisible();
  expect(screen.getByText('Question 1 of 8')).toBeVisible();
  expect(screen.queryByText('Read my guide')).toBeNull();
  answerAs('ENFP');
  expect(screen.getByText('INTJ × ENFP')).toBeVisible();
  expect(screen.getByText('Compare answers · 1/8 alike')).toBeVisible();
  expect(screen.getByText('Read the full pairing guide')).toHaveAttribute('href','/compatibility/enfp-and-intj');
  expect(localStorage.getItem('othrhalff_archetype')).toBe('INTJ');
  expect(complete).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByText('Clear friend’s result'));
  expect(screen.queryByText('INTJ × ENFP')).toBeNull();
});

test('known types can be compared without answering, including identical types', () => {
  render(<ViralArchetypeQuiz/>);
  fireEvent.change(screen.getByLabelText('Your type'), {target:{value:'ISFP'}});
  fireEvent.change(screen.getByLabelText('Friend’s type'), {target:{value:'ISFP'}});
  expect(screen.getByText('ISFP × ISFP')).toBeVisible();
  expect(screen.queryByText(/Compare answers/)).toBeNull();
  expect(screen.getByText('Read the full pairing guide')).toHaveAttribute('href','/compatibility/isfp-and-isfp');
});
