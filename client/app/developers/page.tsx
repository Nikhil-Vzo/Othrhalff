import { permanentRedirect } from 'next/navigation';

export default function DevelopersRedirectPage() {
  permanentRedirect('/team');
}
