import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Student Profile',
  robots: {
    index: false,
    follow: false,
  },
};

export default function UserProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
