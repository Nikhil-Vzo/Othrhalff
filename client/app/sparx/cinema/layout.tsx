import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sparx Cinema',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SparxCinemaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
