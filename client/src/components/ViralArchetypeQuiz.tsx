'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { growthEvent } from '../utils/growth';
import { Check, Share2, ArrowLeft, ArrowRight, UsersRound } from 'lucide-react';
import { personalityTypes, type PersonalityType } from '../seo/data/personalityTypes';
import { stories } from '../seo/data/campusStories';
import { axes, pairing, partnerAdvice, questions, scoreQuiz } from '../data/vibeQuiz';
import css from '../../app/vibe/vibe.module.css';

function Bloom({ code }: { code: string }) {
  return <img alt="" width="76" height="76" src={'/vibe-art/' + code.toLowerCase() + '.svg'} />;
}

function Questionnaire({ answers, change, friend = false }: {
  answers: string[]; change: (answers: string[]) => void; friend?: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const timer = useRef<number | null>(null);
  const [picked, setPicked] = useState('');
  const { prompt, options } = questions[answers.length];
  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  function advance(next: string[]) {
    change(next);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }

  function choose(vote: string) {
    if (timer.current !== null) return;
    setPicked(vote);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setPicked('');
      advance([...answers, vote]);
    }, 300);
  }

  return (
    <div className={css.quiz}>
      <div className={css.quizTop}>
        <span>{friend ? 'Question ' : 'Your turn · '}{answers.length + 1} of {questions.length}</span>
        {answers.length > 0 && <button disabled={!!picked} onClick={() => advance(answers.slice(0,-1))}><ArrowLeft size={15}/> Back</button>}
      </div>
      <div className={css.steps} aria-hidden="true">{questions.map(({prompt}, i) =>
        <i key={prompt} data-active={i <= answers.length} />)}</div>
      <div key={prompt} className={css.question}>
        <h2 tabIndex={-1} ref={heading}>{prompt}</h2>
        {options.map(([vote,title], i) => (
          <button key={vote} className={css.answer} aria-pressed={picked === vote}
            disabled={!!picked} onClick={() => choose(vote)}>
            <b aria-hidden="true">{picked === vote ? <Check size={18}/> : 'ABCD'[i]}</b>
            <span><strong>{title}</strong></span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

type Entry = { code: string; answers?: string[] };
const empty = { code: '' };

export function ViralArchetypeQuiz({ onComplete }: { onComplete?: (result: PersonalityType) => void }) {
  const [answers, setAnswers] = useState<string[]>([]);
  const [you, setYou] = useState<Entry>(empty);
  const [friend, setFriend] = useState<Entry>(empty);
  const [round, setRound] = useState<string[] | null>(null);
  const result = scoreQuiz(answers);
  const quiz = useRef<HTMLElement>(null);
  const comparison = useRef<HTMLElement>(null);

  function moveTo(target: typeof quiz) {
    requestAnimationFrame(() => {
      target.current?.focus({ preventScroll: true });
      target.current?.scrollIntoView?.({ block: 'start' });
    });
  }

  function choose(next: string[]) {
    setAnswers(next);
    const match = scoreQuiz(next);
    if (!match) return;
    setYou({ code: match.code, answers: next });
    try {
      localStorage.setItem('othrhalff_archetype', match.code);
      localStorage.setItem('othrhalff_archetype_name', match.name);
    } catch { /* The quiz works without storage. */ }
    growthEvent('quiz_complete');
    onComplete?.(match);
    moveTo(quiz);
  }

  function changeFriend(next: string[]) {
    const match = scoreQuiz(next);
    if (!match) return setRound(next);
    setFriend({ code: match.code, answers: next });
    setRound(null);
    moveTo(comparison);
  }

  function restart() {
    setAnswers([]);
    setYou(empty);
    setFriend(empty);
    moveTo(quiz);
  }

  function passPhone() {
    if (result) setYou({code: result.code, answers});
    setRound([]);
    moveTo(quiz);
  }

  const both = you.code && friend.code;
  return <>
    <section id="quiz" aria-label="Campus personality quiz" ref={quiz} tabIndex={-1} className={css.stage}>
      {round !== null ? <div id="compare" className={css.handoff}>
        <h1>Friend’s turn</h1>
        <p>Answer for yourself.</p>
        <Questionnaire friend answers={round} change={changeFriend}/>
        <button className={css.compareLink} onClick={() => setRound(null)}>Cancel</button>
      </div> : !result ? <div className={css.hero}>
        <div className={css.intro} data-playing={answers.length > 0}>
          <div className={css.blooms} aria-hidden="true">
            {['infp','istp','enfp'].map(code => <Bloom key={code} code={code}/>)}
          </div>
          <span className={css.eyebrow}>College personality quiz</span>
          <h1>Find your <em>campus type.</em></h1>
          <p>{questions.length} questions. Play solo or with a friend.</p>
        </div>
        <Questionnaire answers={answers} change={choose}/>
      </div> : <div className={css.report}>
        <div className={css.result}>
          <Bloom code={result.code}/>
          <span className={css.eyebrow}>Your campus archetype</span>
          <h1>{result.code} · {result.name}</h1>
          <p>{stories[result.code].scene}</p>
          <div className={css.votes}>{axes.map((axis,i) =>
            <div key={axis.name}><span>{axis.name}</span><strong>{axis.labels[axis.pair.indexOf(result.code[i])]}</strong></div>
          )}</div>
          <button className={css.primary} onClick={passPhone}><UsersRound size={17}/> Pass to a friend</button>
          <Link className={css.compareLink} href={'/vibe/' + result.code.toLowerCase()}>Read my guide <ArrowRight size={17}/></Link>
          <InviteFriend />
          <button onClick={restart}>Take it again</button>
        </div>
        <div className={css.partner}>
          <span className={css.eyebrow}>Friendship & dating</span>
          <h2>Who might suit you?</h2>
          <p>{partnerAdvice[result.code]}</p>
          <details className={css.answers}><summary>Green flags</summary>
          <ul>{result.greenFlags.map(flag => <li key={flag}>{flag}</li>)}</ul></details>
          <h3>Pairings to explore</h3>
          <div className={css.pairs}>{result.bestMatches.map(code =>
            <Link key={code} href={pairing(result.code,code)}>{code} <ArrowRight size={14}/></Link>)}</div>
          <div className={css.signup}>
            <p>Sign up to discover shared interests.</p>
            <Link className={css.primary} href="/login">Meet students at my college <ArrowRight size={16}/></Link>
          </div>
        </div>
      </div>}
    </section>
    {round === null && <section id="compare" tabIndex={-1} ref={comparison} className={css.compare}>
      <div>
        <h2>Compare types</h2>
        <p>{both ? 'You’re on the left. Your friend is on the right.' : 'Already know your types? Pick both.'}</p>
      </div>
      <div>
        <div className={css.selectors}>
          {[you,friend].map((entry,i) => <div key={i}>
            <label>{i ? 'Friend’s type' : 'Your type'}
              <select value={entry.code} onChange={e => (i ? setFriend : setYou)({code:e.target.value})}>
                <option value="">Choose type</option>
                {personalityTypes.map(t => <option key={t.code} value={t.code}>{t.code}</option>)}
              </select>
            </label>
            {entry.code && <small>{personalityTypes.find(t => t.code === entry.code)?.name}</small>}
          </div>)}
        </div>
        {friend.code && <button className={css.clear} onClick={() => setFriend(empty)}>Clear friend’s result</button>}
      </div>
      {both && <Comparison you={you} friend={friend}/>}
    </section>}
  </>;
}

function Comparison({you, friend}: {you: Entry; friend: Entry}) {
  const a = you.answers, b = friend.answers;
  return <div className={css.comparison}>
    <h3 aria-live="polite"><Bloom code={you.code}/>{you.code} × {friend.code}<Bloom code={friend.code}/></h3>
    <div className={css.breakdown}>{axes.map(({pair,name,labels,same,bridge},i) => {
      const left = pair.indexOf(you.code[i]), right = pair.indexOf(friend.code[i]);
      return <div key={name}><small>{name}</small>
        <strong>{left === right ? 'Both prefer ' + labels[left].toLowerCase() : labels[left] + ' / ' + labels[right]}</strong>
        <p>{left === right ? same[left] : bridge}</p>
      </div>;
    })}</div>
    {a && b && <details className={css.answers}>
      <summary>Compare answers · {a.filter((v,i) => v === b[i]).length}/{questions.length} alike</summary>
      {questions.map(({prompt,options},i) => <div key={prompt}>
        <strong>{prompt}</strong><p>You · {options.find(([key]) => key === a[i])?.[1]}</p><p>Friend · {options.find(([key]) => key === b[i])?.[1]}</p>
      </div>)}
    </details>}
    <Link className={css.compareLink} href={pairing(you.code, friend.code)}>Read the full pairing guide <ArrowRight size={16}/></Link>
  </div>;
}

function InviteFriend() {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const url = 'https://www.othrhalff.in/vibe?utm_source=student&utm_medium=referral&utm_campaign=campus_quiz#quiz';
  async function invite() {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'What’s your campus type?', text: 'I found my campus type in eight questions. What’s yours?', url });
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
      {state === 'copied' ? 'Quiz link copied' : 'Share quiz link'} <Share2 size={16} aria-hidden="true" />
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
