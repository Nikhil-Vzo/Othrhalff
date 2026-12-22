'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { growthEvent } from '../utils/growth';
import { Share2, ArrowLeft, ArrowRight, UsersRound } from 'lucide-react';
import { personalityTypes, type PersonalityType } from '../seo/data/personalityTypes';
import { stories } from '../seo/data/campusStories';
import { axes, pairing, partnerAdvice, questions, scoreQuiz } from '../data/vibeQuiz';
import css from '../../app/vibe/vibe.module.css';

function Bloom({ code }: { code: string }) {
  return <img alt="" width="76" height="76" src={'/vibe-art/' + code.toLowerCase() + '.svg'} />;
}

function Questionnaire({ answers, change, friend = false }: {
  answers: string; change: (answers: string) => void; friend?: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [prompt, a, titleA, detailA, b, titleB, detailB] = questions[answers.length];
  function choose(next: string) {
    change(next);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }
  return (
    <div className={css.quiz}>
      <div className={css.quizTop}>
        <span>{friend && 'Friend · '}Question {answers.length + 1} of {questions.length}</span>
        {answers && <button onClick={() => choose(answers.slice(0,-1))}><ArrowLeft size={15}/> Back</button>}
      </div>
      <div className={css.steps} aria-hidden="true">{questions.map(([q], i) =>
        <i key={q} data-active={i <= answers.length} />)}</div>
      <h2 tabIndex={-1} ref={heading}>{prompt}</h2>
      {[[a,titleA,detailA],[b,titleB,detailB]].map(([letter,title,detail], i) => (
        <button key={letter} className={css.answer} onClick={() => choose(answers + letter)}>
          <b aria-hidden="true">{i ? 'B' : 'A'}</b>
          <span><strong>{title}</strong><small>{detail}</small></span>
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      ))}
      <p className={css.hint}>Choose what feels most like you on a typical day.</p>
    </div>
  );
}

type Entry = { code: string; answers?: string };
const empty = { code: '' };

export function ViralArchetypeQuiz({ onComplete }: { onComplete?: (result: PersonalityType) => void }) {
  const [answers, setAnswers] = useState('');
  const [you, setYou] = useState<Entry>(empty);
  const [friend, setFriend] = useState<Entry>(empty);
  const [round, setRound] = useState<string | null>(null);
  const result = scoreQuiz(answers);
  const quiz = useRef<HTMLElement>(null);
  const comparison = useRef<HTMLElement>(null);

  function moveTo(target: HTMLElement | null) {
    requestAnimationFrame(() => {
      target?.focus({ preventScroll: true });
      target?.scrollIntoView?.({ block: 'start' });
    });
  }

  function choose(next: string) {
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
    moveTo(quiz.current);
  }

  function changeFriend(next: string) {
    const match = scoreQuiz(next);
    if (!match) return setRound(next);
    setFriend({ code: match.code, answers: next });
    setRound(null);
    moveTo(comparison.current);
  }

  function restart() {
    setAnswers('');
    setYou(empty);
    moveTo(quiz.current);
  }

  const both = you.code && friend.code;
  return <>
    <section id="quiz" aria-label="Campus personality quiz" ref={quiz} tabIndex={-1} className={css.stage}>
      {!result ? <div className={css.hero}>
        <div className={css.intro}>
          <div className={css.blooms} aria-hidden="true">
            {['infp','istp','enfp'].map(code => <Bloom key={code} code={code}/>)}
          </div>
          <span className={css.eyebrow}>Free college personality quiz</span>
          <h1>Find your <em>campus type.</em></h1>
          <p>Answer 12 questions about college life. Meet your archetype, explore who might suit you and compare results with a friend.</p>
          <a href="#compare"><UsersRound size={18}/> Compare two types <ArrowRight size={16}/></a>
        </div>
        <Questionnaire answers={answers} change={choose}/>
      </div> : <div className={css.report}>
        <div className={css.result}>
          <Bloom code={result.code}/>
          <span className={css.eyebrow}>Your campus archetype</span>
          <h1>{result.code} · {result.name}</h1>
          <p>{stories[result.code].scene}</p>
          <div className={css.votes}>{axes.map((axis,i) =>
            <div key={axis.name}><span>{axis.name}</span><strong>{axis.labels[axis.pair.indexOf(result.code[i])]}</strong>
              <small>{answers.split(result.code[i]).length - 1} of 3</small></div>
          )}</div>
          <Link className={css.primary} href={'/vibe/' + result.code.toLowerCase()}>Read my guide <ArrowRight size={17}/></Link>
          <InviteFriend />
          <button onClick={restart}>Take it again</button>
        </div>
        <div className={css.partner}>
          <span className={css.eyebrow}>Friendship & dating</span>
          <h2>Who might suit you?</h2>
          <p>{partnerAdvice[result.code]}</p>
          <h3>Green flags to look for</h3>
          <ul>{result.greenFlags.map(flag => <li key={flag}>{flag}</li>)}</ul>
          <h3>Pairings to explore</h3>
          <div className={css.pairs}>{result.bestMatches.map(code =>
            <Link key={code} href={pairing(result.code,code)}>{code} <ArrowRight size={14}/></Link>)}</div>
          <p>These are conversation starters. A four-letter type can’t predict a relationship.</p>
          <a className={css.compareLink} href="#compare" onClick={() => setYou({code:result.code, answers})}>Compare with a friend <ArrowRight size={16}/></a>
          <div className={css.signup}>
            <h3>Find people who share your interests</h3>
            <p>Sign up for OthrHalff to explore student profiles at your college and see what you have in common.</p>
            <Link className={css.primary} href="/login">Meet students at my college <ArrowRight size={16}/></Link>
          </div>
        </div>
      </div>}
    </section>
    <section id="compare" tabIndex={-1} ref={comparison} className={css.compare}>
      <div>
        <span className={css.eyebrow}>Friend comparison</span>
        <h2>How do you two click?</h2>
        <p>Choose both archetypes or take turns on this device. Finish both quizzes to compare individual answers.</p>
      </div>
      {round !== null ? <div>
        <Questionnaire friend answers={round} change={changeFriend}/>
        <button className={css.compareLink} onClick={() => setRound(null)}>Cancel friend’s turn</button>
      </div> : <div>
        <div className={css.selectors}>
          {[you,friend].map((entry,i) => <div key={i}>
            <label>{i ? 'Friend’s type' : 'Your type'}
              <select value={entry.code} onChange={e => (i ? setFriend : setYou)({code:e.target.value})}>
                <option value="">Choose type</option>
                {personalityTypes.map(t => <option key={t.code} value={t.code}>{t.code}</option>)}
              </select>
            </label>
            {entry.code && <small>{personalityTypes.find(t => t.code === entry.code)?.name}</small>}
            <button className={css.compareLink} onClick={() => {
              if (i) { setRound(''); moveTo(comparison.current); }
              else if (result) restart();
              else moveTo(quiz.current);
            }}>{i ? 'Friend’s turn' : result ? 'Retake quiz' : answers ? 'Resume quiz' : 'Take quiz'} <ArrowRight size={14}/></button>
          </div>)}
        </div>
        {friend.code && <button className={css.clear} onClick={() => setFriend(empty)}>Clear friend’s result</button>}
      </div>}
      {both && round === null && <Comparison you={you} friend={friend}/>}
    </section>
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
      <summary>You chose the same answer {Array.from(a).filter((v,i) => v === b[i]).length} out of {questions.length} times. Compare answers</summary>
      {questions.map(([prompt,letter,first,,,second],i) => <div key={prompt}>
        <strong>{prompt}</strong><p>You · {a[i] === letter ? first : second}</p><p>Friend · {b[i] === letter ? first : second}</p>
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
        await navigator.share({ title: 'What’s your campus type?', text: 'I found my campus type in 12 questions. What’s yours?', url });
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
