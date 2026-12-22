'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { growthEvent } from '../utils/growth';
import { Share2, ArrowLeft, ArrowRight, BookOpen, Coffee, Compass, Heart, Lightbulb, ListChecks, Scale, Users } from 'lucide-react';
import { personalityTypes, type PersonalityType } from '../seo/data/personalityTypes';
import css from '../../app/vibe/vibe.module.css';

const questions = [
  {
    prompt: 'A lecture ends early. How do you recharge?',
    options: [
      ['I', 'A quiet break', 'Head to my favourite spot with a book.', BookOpen],
      ['E', 'Find my people', 'See who’s getting chai at the canteen.', Users]
    ]
  },
  {
    prompt: 'Your club gets a small grant. What comes to mind first?',
    options: [
      ['S', 'What we can do today', 'Check prices and see what we already have.', Coffee],
      ['N', 'What we could invent', 'Imagine an event nobody has tried yet.', Lightbulb]
    ]
  },
  {
    prompt: 'Two teammates want the same role. Where do you start?',
    options: [
      ['T', 'Agree on criteria', 'Compare what each person brings to the job.', Scale],
      ['F', 'Hear both stories', 'Ask why the role matters to each of them.', Heart]
    ]
  },
  {
    prompt: 'A whole Saturday off campus. What’s your plan?',
    options: [
      ['J', 'Set the itinerary', 'Pick a route and book a table by Friday.', ListChecks],
      ['P', 'See where we end up', 'Choose a starting point and follow our curiosity.', Compass]
    ]
  }
] as const;

export function ViralArchetypeQuiz({ onComplete }: { onComplete?: (result: PersonalityType) => void }) {
  const [answers, setAnswers] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const result = personalityTypes.find(type => type.code === answers);
  const question = questions[answers.length];

  function choose(next: string) {
    setAnswers(next);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    const match = personalityTypes.find(type => type.code === next);
    if (!match) return;
    try {
      localStorage.setItem('othrhalff_archetype', match.code);
      localStorage.setItem('othrhalff_archetype_name', match.name);
    } catch { /* The quiz works without storage. */ }
    growthEvent('quiz_complete');
    onComplete?.(match);
  }

  return (
    <section className={css.quiz} id="quiz" aria-label="Campus personality quiz">
      <div className={css.quizTop}>
        <span>{result ? 'Your campus type' : 'Question ' + (answers.length + 1) + ' of ' + questions.length}</span>
        {answers && <button onClick={() => choose(answers.slice(0, -1))}><ArrowLeft size={15}/> Back</button>}
      </div>
      <div className={css.steps} aria-hidden="true">{questions.map((q, i) =>
        <i key={q.prompt} data-active={i <= answers.length} />)}</div>
      {result ? (
        <div className={css.result}>
          <img alt="" width="82" height="82" src={'/vibe-art/' + answers.toLowerCase() + '.svg'} />
          <h2 tabIndex={-1} ref={heading}>{answers} · {result.name}</h2>
          <p>{result.tagline}</p>
          <Link className={css.primary} href={'/vibe/' + answers.toLowerCase()}>Read my guide <ArrowRight size={17}/></Link>
          <InviteFriend />
          <Link className={css.join} href="/login">Meet students at my college <ArrowRight size={15}/></Link>
          <button onClick={() => choose('')}>Take it again</button>
        </div>
      ) : (
        <>
          <h2 tabIndex={-1} ref={heading}>{question.prompt}</h2>
          {question.options.map(([letter, title, detail, Icon]) => (
            <button key={letter} className={css.answer} onClick={() => choose(answers + letter)}>
              <Icon size={21} aria-hidden="true" />
              <span><strong>{title}</strong><small>{detail}</small></span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          ))}
        </>
      )}
    </section>
  );
}

function InviteFriend() {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const url = 'https://www.othrhalff.in/vibe?utm_source=student&utm_medium=referral&utm_campaign=campus_quiz#quiz';
  async function invite() {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'What’s your campus type?', text: 'I found my campus type in four questions. What’s yours?', url });
        growthEvent('share', 'native');
        return;
      } catch (error) {
        if ((error as Error)?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
      growthEvent('share', 'clipboard');
    } catch { setState('manual'); }
  }
  return state === 'manual' ?
    <input className={css.invite} aria-label="Copy quiz invite" value={url} readOnly autoFocus onFocus={e => e.currentTarget.select()} /> :
    <button type="button" className={css.invite} onClick={invite} aria-live="polite">
      {state === 'copied' ? 'Quiz link copied' : 'Challenge a friend'} <Share2 size={16} aria-hidden="true" />
    </button>;
}

export function ShareType({ code }: { code: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const link = 'https://www.othrhalff.in/vibe/' + code.toLowerCase();
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setState('copied');
    } catch { setState('manual'); }
  }
  return state === 'manual' ?
    <input aria-label="Copy result link" value={link} readOnly autoFocus onFocus={e => e.currentTarget.select()} /> :
    <button onClick={copy} aria-live="polite">{state === 'copied' ? 'Link copied' : 'Copy result link'}</button>;
}
