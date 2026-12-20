import React from 'react';
import styles from './HopGuide.module.css';

export function HopGuide() {
  return (
    <svg aria-hidden="true" className={styles.hop} viewBox="0 0 124 124" fill="#fff7ea" stroke="#713f33" strokeWidth="2.2" strokeLinejoin="round">
      <circle cx="99" cy="94" r="12" fill="#ffdfc8"/>
      <g>
        <path d="M31 61C13 17 26 5 36 7Q50 8 52 51M72 51Q75 5 90 7C104 8 108 25 94 61"/>
        <path fill="#ff9689" stroke="none" d="M37 52Q25 17 36 17Q43 18 45 49M79 49Q82 17 90 17Q99 19 87 53"/>
      </g>
      <path d="M33 45Q62 33 92 45Q102 59 104 88C108 111 84 117 62 117S16 111 20 88Q22 59 33 45Z"/>
      <path fill="#ffdfc8" stroke="none" d="M21 90C30 113 95 113 103 90C105 111 81 116 62 116S19 110 21 90Z"/>
      <g fill="#ffbfa8" stroke="none">
        <ellipse cx="34" cy="78" rx="8" ry="4"/><ellipse cx="90" cy="78" rx="8" ry="4"/>
      </g>
      <g strokeLinecap="round">
        <path d="M36 68q4-8 9 0M79 68q5-8 9 0" fill="none" strokeWidth="3"/>
        <path d="M53 72q4 8 9 0q5 8 9 0" fill="none"/>
      </g>
      <path d="M34 91c-1 11-15 10-14 0" strokeLinecap="round"/>
      <g className={styles.paw}>
        <path d="M91 89c3-18 19-15 16-3q-5 14-16 10" strokeLinecap="round"/>
      </g>
    </svg>
  );
}
