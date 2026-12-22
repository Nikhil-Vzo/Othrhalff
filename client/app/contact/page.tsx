import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Contact } from '../../src/views/Contact';

export const metadata: Metadata = {
  title: 'Contact Support',
  description: 'Get in touch with the OthrHalff team. Report issues, submit feedback, or reach out for help.',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact Support',
    description: 'Get in touch with the OthrHalff team. Report issues, submit feedback, or reach out for help.',
    url: 'https://www.othrhalff.in/contact',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function Page() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-black grid place-content-center text-center text-white/80 font-sans">
        <h1 className="text-lg font-bold text-white">Contact Support</h1>
        <p>Report an issue or send feedback to OthrHalff.</p>
        <a className="underline" href="/faq">Read frequently asked questions</a>
      </main>
    }>
      <Contact />
    </Suspense>
  );
}
