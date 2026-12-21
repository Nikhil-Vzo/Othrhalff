import type { CampusData } from './campuses';

export interface CampusEditorialCopy {
  eyebrow: string;
  headlineLead: string;
  headlineAccent: string;
  tagline: string;
  subline: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  highlights: {
    title: string;
    detail: string;
    icon: 'users' | 'message' | 'sparkles';
  }[];
  faqs: {
    question: string;
    answer: string;
  }[];
}

function hashSlug(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) {
    h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function getCampusEditorialCopy(campus: CampusData): CampusEditorialCopy {
  const h = hashSlug(campus.slug);
  const spotA = campus.popularTopics[0] || `${campus.shortName} Campus`;
  const spotB = campus.popularTopics[1] || 'Library Lawns';
  const spotC = campus.popularTopics[2] || 'Student Hangouts';
  const city = campus.location.split(',')[0].trim();

  const headlinePatterns: [string, string][] = [
    ['Find your circle at', campus.shortName],
    ['Between classes at', `${campus.shortName}.`],
    ['The honest side of', campus.shortName],
    ['Your people are at', `${campus.shortName}.`],
    ['Real conversations at', campus.shortName],
    ['Skip the small talk at', `${campus.shortName}.`],
  ];

  const taglinePatterns = [
    `From ${spotA} to late-night study runs — meet peers, compare archetypes, and read candid campus tea.`,
    `A calmer space for ${campus.shortName} students in ${city} to find study partners, real friends, and honest discussions.`,
    `Built around the rhythms of ${campus.shortName}: ${spotA}, ${spotB}, and the conversations your group chats keep skipping.`,
    `Discover classmates who share your vibe around ${spotA} and ${spotC}, without noisy feeds or follower clout.`,
    `Find study buddies before finals, explore your campus archetype, and drop anonymous ${campus.shortName} thoughts.`,
    `One hub for ${campus.shortName} life — peer discovery, personality guides, and a dedicated confession board.`,
  ];

  const titlePatterns = [
    `${campus.shortName} Student Community, Confessions & Study Partners`,
    `${campus.name} – Campus Friends, Tea & Connections`,
    `${campus.shortName} Campus Hub: Confessions, Peers & Student Life`,
    `Meet ${campus.shortName} Students – Study Circles & Anonymous Tea`,
  ];

  const descPatterns = [
    `Explore the ${campus.name} hub in ${campus.location}. Find study partners, campus friends, and anonymous ${campus.shortName} confessions around ${spotA} and ${spotB}.`,
    `Connect with ${campus.shortName} peers in ${city}. Browse anonymous ${campus.name} tea, explore personality compatibility, and join conversations with Google or Magic Link sign-in.`,
    `A dedicated ${campus.name} community page for ${city} students — discover peers, check campus topics like ${spotA} and ${spotC}, and read anonymous confessions.`,
  ];

  const [headlineLead, headlineAccent] = headlinePatterns[h % headlinePatterns.length];
  const tagline = taglinePatterns[h % taglinePatterns.length];
  const seoTitle = titlePatterns[h % titlePatterns.length];
  const seoDescription = descPatterns[h % descPatterns.length];

  const subline = `${campus.name} sits at the heart of ${campus.location}. Whether you are new to ${spotA}, preparing for exams around ${spotB}, or looking for honest conversations beyond crowded group chats, this hub brings your campus context into one place.`;

  const highlights: CampusEditorialCopy['highlights'] = [
    {
      title: `Anonymous ${campus.shortName} Tea`,
      detail: `Read and post campus thoughts around ${spotA} and ${spotC} without showing your public profile name. Backed by clear rules and reporting tools.`,
      icon: 'message',
    },
    {
      title: 'Study & Hangout Circles',
      detail: `Meet ${campus.shortName} peers in ${city} for exam prep, gym routines, coding clubs, or low-pressure coffee breaks near ${spotB}.`,
      icon: 'users',
    },
    {
      title: 'Archetype & Compatibility',
      detail: `Take the free 60-second radar before jumping into chats to understand your social rhythm and compare communication styles.`,
      icon: 'sparkles',
    },
  ];

  const faqs: CampusEditorialCopy['faqs'] = [
    {
      question: `How do I join the ${campus.shortName} community on Othrhalff?`,
      answer: `Sign in with Google or an email magic link at othrhalff.in/login, choose ${campus.name} in your profile setup, and explore your campus hub and confession board.`,
    },
    {
      question: `Can I read ${campus.shortName} confessions without creating an account?`,
      answer: `Yes. The ${campus.shortName} campus confession board at othrhalff.in/tea/${campus.slug} and the global confessions feed are publicly readable without signing in.`,
    },
    {
      question: `What topics are popular around ${campus.shortName}?`,
      answer: `Students frequently talk about ${campus.popularTopics.slice(0, 4).join(', ')}, exam prep, hostel life, clubs, and finding study or hangout partners in ${city}.`,
    },
  ];

  return {
    eyebrow: `${city} · ${campus.type} University`,
    headlineLead,
    headlineAccent,
    tagline,
    subline,
    seoTitle,
    seoDescription,
    keywords: [
      `${campus.shortName} community`,
      `${campus.name} students`,
      `${campus.shortName} confessions`,
      `${campus.shortName} campus tea`,
      `${campus.shortName} study partners`,
      `make friends at ${campus.shortName}`,
      `${city} college community`,
      'campus social network',
    ],
    highlights,
    faqs,
  };
}
