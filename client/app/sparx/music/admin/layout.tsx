import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sparx Music Admin',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SparxMusicAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
