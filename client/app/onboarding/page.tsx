import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Onboarding } from '../../src/views/Onboarding';

export const metadata: Metadata = {
  title: 'Onboarding',
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black flex items-center justify-center text-white/50 font-sans">Loading...</div>}>
      <Onboarding />
    </Suspense>
  );
}
