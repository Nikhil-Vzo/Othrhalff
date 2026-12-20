import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { UserProfile } from '../types';
import { profileCompletion } from '../lib/profileCompletion';
import styles from './ProfileReminder.module.css';

export function ProfileDot() {
  return <span aria-hidden="true" className={styles.dot} />;
}

// Mounted with a per-account key. Dismissing this never marks the profile as complete.
export function ProfileReminder({ user }: { user: UserProfile }) {
  const router = useRouter();
  const key = 'profile-reminder:' + user.id;
  const [dismissed, setDismissed] = useState(() => {
    try { return sessionStorage.getItem(key) === 'dismissed'; }
    catch { return false; }
  });
  const { percent, missing } = profileCompletion(user);
  if (dismissed || !missing.length) return null;
  function dismiss() {
    setDismissed(true);
    try { sessionStorage.setItem(key, 'dismissed'); } catch { /* Storage is optional. */ }
  }
  return (
    <div className="z-20 shrink-0 mb-2 mx-4 flex items-center self-center w-[calc(100%-2rem)] max-w-md rounded-2xl bg-zinc-900 border border-white/10">
      <button type="button" className="flex flex-1 min-h-11 items-center gap-2 px-3 text-sm font-semibold text-white"
        onClick={() => router.push('/profile#complete')}>
        <span className="text-pink-300">{percent}%</span>
        Finish your profile <ArrowRight size={16} aria-hidden="true" />
      </button>
      <button type="button" className="w-11 h-11 grid place-items-center text-zinc-400" onClick={dismiss}
        aria-label="Dismiss profile reminder"><X size={17} /></button>
    </div>
  );
}
