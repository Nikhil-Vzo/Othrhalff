import React from 'react';
import { Bell, Lock, Search, type LucideProps } from 'lucide-react';
import styles from './SidebarMotion.module.css';

export function SearchIcon({ children, ...props }: LucideProps) {
  return (
    <Search {...props}>
      <g className={styles.radar} stroke="#ff007f" strokeWidth="1.6">
        <path d="M11 11V5.5" />
        <path d="M11 11V5.5A5.5 5.5 0 0 0 5.5 11Z" fill="currentColor" fillOpacity=".24" stroke="none" />
      </g>
      <circle className={styles.target} cx="14" cy="9" r="1.7" stroke="none" fill="#ff007f" />
      {children}
    </Search>
  );
}

export function BellIcon(props: LucideProps) {
  return (
    <Bell {...props}>
      <g className={styles.waves} strokeWidth="1.6">
        <path d="M3 4Q0 7 1 11M21 4Q24 7 23 11" />
      </g>
    </Bell>
  );
}

export function LockIcon(props: LucideProps) {
  return (
    <Lock {...props}>
      <g className={styles.keyhole} stroke="none" fill="currentColor">
        <circle cx="12" cy="15.5" r="1.45" />
        <path d="M11.3 16h1.4l.45 3h-2.3Z" />
      </g>
    </Lock>
  );
}
