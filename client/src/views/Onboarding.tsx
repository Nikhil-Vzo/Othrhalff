"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Camera, Check, Ghost, Loader2, Search, UserRound, Calendar, Users, GraduationCap } from 'lucide-react';
import { mapProfileToAppUser, useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { authService } from '../services/auth';
import { growthEvent } from '../utils/growth';
import { profileAge, validAge } from '../lib/profileAge';
import { isProfileComplete } from '../lib/profileHelper';
import { AVATAR_PRESETS, BRANCH_CATEGORIES, CHHATTISGARH_COLLEGES, LOOKING_FOR_OPTIONS, YEAR_OPTIONS } from '../constants';
import { HopGuide } from '../components/HopGuide';
import type { UserProfile } from '../types';
import styles from './Onboarding.module.css';

const colleges = CHHATTISGARH_COLLEGES.filter(name => name !== 'Other');
const fields = BRANCH_CATEGORIES.filter(name => name !== 'Other');
const genders = ['Male', 'Female', 'Other'];
const draftKey = (id: string) => 'othrhalff_onboarding_v2_' + id;

function clearDraft(id: string) {
  try { sessionStorage.removeItem(draftKey(id)); } catch { /* Storage is optional. */ }
}

function initialDetails(profile: UserProfile) {
  const placeholder = !profile.branch || profile.branch === 'General';
  const name = profile.realName.trim();
  return {
    realName: ['Campus User', 'Campus Student'].includes(name) ? '' : name,
    avatar: profile.avatar || AVATAR_PRESETS[0],
    gender: placeholder || !genders.includes(profile.gender) ? '' : profile.gender,
    age: String(profile.age ?? (['2000-01-01', '2002-01-01'].includes(profile.dob) ? '' : profileAge(profile) ?? '')),
    university: /^(global|unspecified|other)$/i.test(profile.university.trim()) ? '' : profile.university.trim(),
    branch: placeholder ? '' : profile.branch,
    year: placeholder && profile.year === '1st Year' ? '' : profile.year,
    lookingFor: profile.lookingFor || []
  };
}
type Details = ReturnType<typeof initialDetails>;

// Only recognize an established profile from stored answers. A Google display
// name on a brand new account is not evidence of completed setup.
function missingDetails(profile: UserProfile, storedName?: string) {
  const name = storedName?.trim();
  const college = profile.university.trim();
  if (!name || /^(campus student|campus user)$/i.test(name) ||
      !college || /^(global|unspecified|other)$/i.test(college) ||
      !genders.includes(profile.gender) || profile.branch.trim()) return null;

  const hasAge = validAge(profile.age) || (profile.age == null &&
    !['2000-01-01', '2002-01-01'].includes(profile.dob.trim()) && profileAge(profile) !== null);
  if (hasAge) return 'course';
  const hasAnswers = [profile.interests, profile.lookingFor].some(answers =>
    Array.isArray(answers) && answers.some(answer => typeof answer === 'string' && answer.trim()));
  return profile.bio.trim() || hasAnswers ? 'courseAndAge' : null;
}

type SetupProfile = UserProfile & { updatedAt: string | null; missing: ReturnType<typeof missingDetails> };

function restore(profile: UserProfile) {
  const fresh = { details: initialDetails(profile), step: 1 };
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey(profile.id)) || 'null');
    if (saved && [1, 2].includes(saved.step) && Array.isArray(saved.details?.lookingFor) &&
        saved.details.lookingFor.every((x: unknown) => typeof x === 'string') &&
        Object.keys(fresh.details).every(k => k === 'lookingFor' || typeof saved.details[k] === 'string')) {
      return { details: saved.details as Details, step: saved.step as number };
    }
  } catch { /* Invalid or unavailable cache. */ }
  return fresh;
}

export function Onboarding() {
  const navigate = useRouter();
  const { isLoading, currentUser, needsOnboarding, acceptProfile } = useAuth();
  const [profile, setProfile] = useState<SetupProfile | null>(null);
  const [failure, setFailure] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const id = currentUser?.id;

  useEffect(() => {
    if (isLoading) return;
    if (!id) { navigate.replace('/login'); return; }
    if (!needsOnboarding) { clearDraft(id); navigate.replace('/home'); return; }
    let stale = false;
    async function load() {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (stale) return;
      if (error || !user || user.id !== id) throw new Error('Session unavailable');
      const result = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (stale) return;
      if (result.error) throw result.error;
      const existing = mapProfileToAppUser(result.data, user);
      if (isProfileComplete(existing)) {
        clearDraft(user.id);
        acceptProfile(existing);
        return;
      }
      if (['Campus User', 'Campus Student'].includes(existing.realName.trim())) {
        existing.realName = user.user_metadata?.full_name || user.user_metadata?.name || '';
      }
      setProfile({ ...existing, updatedAt: result.data?.updated_at ?? null,
        missing: missingDetails(existing, result.data?.real_name) });
    }
    setFailure(false);
    load().catch(() => { if (!stale) setFailure(true); });
    return () => { stale = true; };
  }, [id, needsOnboarding, isLoading, attempt, navigate, acceptProfile]);

  if (failure) return (
    <main className={styles.wait}>
      <p role="alert">Couldn’t load your profile. Your saved details are safe.</p>
      <button onClick={() => setAttempt(n => n + 1)}>Try again</button>
      <a href="/login">Back to sign in</a>
    </main>
  );
  if (!profile || profile.id !== id || !needsOnboarding) return (
    <main className={styles.wait} role="status">Loading your profile…</main>
  );
  return <Setup key={profile.id} profile={profile} />;
}

function Setup({ profile }: { profile: SetupProfile }) {
  const { acceptProfile } = useAuth();
  const returning = !!profile.missing;
  const needsAge = profile.missing === 'courseAndAge';
  const [draft, setDraft] = useState(() => returning
    ? { details: { ...initialDetails(profile), age: '', branch: '' }, step: 1 }
    : restore(profile));
  const { details, step } = draft;
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<UserProfile | null>(null);
  const busy = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);


  useEffect(() => {
    if (saved) {
      clearDraft(profile.id);
      const timer = setTimeout(() => acceptProfile(saved),
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 480);
      return () => clearTimeout(timer);
    }
    if (returning) return;
    try { sessionStorage.setItem(draftKey(profile.id), JSON.stringify(draft)); }
    catch { clearDraft(profile.id); }
  }, [draft, profile.id, saved, acceptProfile, returning]);

  function change(patch: Partial<Details>) {
    setDraft(prev => ({ ...prev, details: { ...prev.details, ...patch } }));
    setError('');
  }

  function go(next: number) {
    setDraft(prev => ({ ...prev, step: next }));
    setError('');
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }

  function warn(message: string, field?: string) {
    setError(message);
    if (field) form.current?.querySelector<HTMLElement>('#' + field)?.focus();
  }

  async function photo(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      warn('Choose a photo under 2 MB.');
      return;
    }
    setUploading(true);
    try {
      const avatar = await authService.compressImage(file);
      if (!avatar.startsWith('data:image/')) throw new Error('Invalid photo');
      change({ avatar });
    } catch { warn('Couldn’t read that photo. Try another image.'); }
    finally { setUploading(false); }
  }

  const { gender, year, avatar, lookingFor } = details;
  const realName = details.realName.trim();
  const age = Number(details.age);
  const university = details.university.trim();
  const branch = details.branch.trim();
  const valid = {
    name: !!realName && !/^(campus user|campus student)$/i.test(realName),
    age: /^\d{2,3}$/.test(details.age) && validAge(age),
    gender: genders.includes(gender),
    college: !!university && !/^(other|global|unspecified)$/i.test(university),
    branch: !!branch && !/^(general|other)$/i.test(branch),
    year: !!year,
    goals: lookingFor.length > 0
  };
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy.current || uploading) return;
    if (!returning) {
      if (step === 2 && (!valid.name || !valid.age || !valid.gender)) { go(1); return; }
      if (!valid.name) return warn('Enter your name or nickname.', 'displayName');
      if (!valid.age) return warn('Enter an age from 18 to 120.', 'age');
      if (!valid.gender) return warn('Choose your gender.', 'gender0');
      if (step === 1) { go(2); return; }
      if (!valid.college) return warn('Enter your college name.', 'college');
    }
    if (!valid.branch) return warn('Enter your field of study.', 'branch');
    if (needsAge && !valid.age) return warn('Enter an age from 18 to 120.', 'age');
    if (!returning && !valid.year) return warn('Select your year.', 'year');
    if (!returning && !valid.goals) return warn('Pick at least one connection preference.', 'goal0');
    busy.current = true;
    setSaving(true);
    setError('');
    try {
      const answers = returning ? (needsAge ? { branch, age } : { branch }) : {
        real_name: realName, age, gender, avatar, year, branch, looking_for: lookingFor,
        university: colleges.find(c => c.toLowerCase() === university.toLowerCase()) || university
      };
      const { row, written } = await authService.saveOnboarding(profile.id, answers, profile.updatedAt);
      if (returning && !written && !isProfileComplete(row)) {
        busy.current = false;
        setSaving(false);
        return warn('Your profile changed. Refresh this page to see your latest details.');
      }
      if (row?.id !== profile.id || !isProfileComplete(row)) throw new Error('Incomplete response');
      setSaved(mapProfileToAppUser(row));
      if (written && !returning) growthEvent('onboarding_complete');
    } catch {
      busy.current = false;
      setSaving(false);
      warn('Couldn’t save your profile. Your answers are still here. Try again.');
    }
  }

  function pick(option: string) {
    const chosen = details.lookingFor;
    if (!chosen.includes(option) && chosen.length >= 2) {
      warn('Choose up to two.');
      return;
    }
    change({ lookingFor: chosen.includes(option) ? chosen.filter(x => x !== option) : [...chosen, option] });
  }

  const ageInput = (
    <label><Calendar aria-hidden="true" />Age
      <input id="age" type="text" inputMode="numeric" maxLength={3} placeholder="18+" value={details.age}
        onChange={e => change({ age: e.target.value })} />
    </label>
  );
  const courseInput = (
    <label>Field of study
      <input id="branch" list="subjects" autoComplete="off" maxLength={80} value={details.branch}
        onChange={e => change({ branch: e.target.value })} />
      <datalist id="subjects">{fields.map(f => <option key={f} value={f} />)}</datalist>
    </label>
  );

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}><Ghost aria-hidden="true" />Othr<span>Halff</span></div>
      </header>

      <div className={styles.layout}>
        <form ref={form} onSubmit={submit} noValidate className={styles.form}>
          {!returning && <div className={styles.progress} role="progressbar" aria-label="Profile setup"
            aria-valuemin={0} aria-valuemax={2} aria-valuenow={step} aria-valuetext={'Step ' + step + ' of 2'}>
            <span>{step} of 2</span>
            <div className={styles.track}><i style={{ width: (step * 50) + '%' }} /></div>
          </div>}
          <fieldset disabled={saving} key={step} className={styles.step}>
            <div className={styles.heading}>
              {step === 2 && <button aria-label="Back to your details" type="button" onClick={() => go(1)}><ArrowLeft /></button>}
              <h1 tabIndex={-1} ref={title}>{returning ? 'Welcome back' : step === 1 ? 'About you' : 'Your campus'}</h1>
            </div>
            {returning ? <>
              {courseInput}
              {needsAge && ageInput}
            </> : step === 1 ? <>
              <div className={styles.photo}>
                <label>
                  <img src={details.avatar} alt="Profile" referrerPolicy="no-referrer" onError={e => { if (!e.currentTarget.src.endsWith('/auth-mascot.webp')) e.currentTarget.src = '/auth-mascot.webp'; }} />
                  <span><Camera size={16} /></span>
                  <input type="file" accept="image/*" disabled={uploading} aria-label="Change photo" onChange={photo} />
                </label>
                {uploading && <strong>Preparing…</strong>}
              </div>
              <div className={styles.identity}>
                <label><UserRound aria-hidden="true" />Display name
                  <input id="displayName" autoComplete="nickname" maxLength={50} value={details.realName}
                    onChange={e => change({ realName: e.target.value })} />
                </label>
                {ageInput}
              </div>
              <fieldset className={styles.choices}>
                <legend><Users aria-hidden="true" />Gender</legend>
                {genders.map((gender, index) => <button type="button" key={gender} id={'gender' + index}
                  aria-pressed={details.gender === gender} onClick={() => change({ gender })}>{details.gender === gender && <Check size={15} />}{gender}</button>)}
              </fieldset>
            </> : <>
              <label><GraduationCap aria-hidden="true" />College
                <span className={styles.college}><Search size={18} aria-hidden="true"/>
                  <input id="college" list="colleges" autoComplete="off" placeholder="Search or type" maxLength={140}
                    value={details.university} onChange={e => change({ university: e.target.value })} />
                </span>
                <datalist id="colleges">{colleges.map(c => <option key={c} value={c} />)}</datalist>
              </label>
              <div className={styles.pair}>
                {courseInput}
                <label>Year
                  <select id="year" value={details.year} onChange={e => change({ year: e.target.value })}>
                    <option value="" disabled>Select</option>
                    {Array.from(new Set([...YEAR_OPTIONS, details.year])).filter(Boolean).map(y => <option key={y}>{y}</option>)}
                  </select>
                </label>
              </div>
              <fieldset className={styles.goals}>
                <legend>Looking for <span>(1–2)</span></legend>
                {LOOKING_FOR_OPTIONS.map((option, index) => {
                  const selected = details.lookingFor.includes(option);
                  return <button key={option} type="button" id={'goal' + index} aria-pressed={selected} onClick={() => pick(option)}>
                    {selected && <Check size={14} />}{option}
                  </button>;
                })}
              </fieldset>
            </>}
          </fieldset>
          <footer className={styles.actions}>
            {error && <p role="alert">{error}</p>}
            <button type="submit" disabled={uploading || saving}>
              {saved ? 'You’re in!' : saving ? 'Saving…' : returning ? 'Save and continue' : step === 1 ? 'Continue' : 'Enter OthrHalff'}
              {saved ? <HopGuide /> : saving ? <Loader2 /> : <ArrowRight />}
            </button>
          </footer>
        </form>
      </div>
    </main>
  );
}
