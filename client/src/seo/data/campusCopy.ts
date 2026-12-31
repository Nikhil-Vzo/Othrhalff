import type { CampusData } from './campuses';

export interface CampusGuideLink {
  title: string;
  href: string;
  label: string;
}

export interface CampusEditorialCopy {
  eyebrow: string;
  headlineLead: string;
  headlineAccent: string;
  tagline: string;
  subline: string;
  campusContext: string;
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
  teaIntro: string;
  teaGuidelines: string[];
  teaFaqs: {
    question: string;
    answer: string;
  }[];
  relatedGuides: CampusGuideLink[];
}

function hashSlug(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) {
    h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return h;
}

const CHHATTISGARH_SLUGS = new Set([
  'nit-raipur',
  'amity-raipur',
  'iit-bhilai',
  'iiit-naya-raipur',
  'iim-raipur',
  'hnlu-raipur',
  'aiims-raipur',
  'bit-durg',
  'csvtu-bhilai',
  'prsu-raipur',
  'ggu-bilaspur',
  'kalinga-university-raipur',
  'itm-university-raipur',
  'mats-university',
  'ssipmt-raipur',
  'op-jindal-university-raigarh',
]);

function getInstitutionNuance(campus: CampusData): string {
  const city = campus.location.split(',')[0].trim();
  switch (campus.type) {
    case 'Government':
      return `As a public institution in ${city}, ${campus.shortName} brings together large batches across branches, hostels, and clubs — making topic-based study circles and candid campus discussions especially useful.`;
    case 'Ivy League':
      return `With residential houses, intense seminar schedules, and clubs spanning ${city}, ${campus.shortName} students often look beyond crowded group chats for focused study partners and honest conversations.`;
    case 'Russell Group':
      return `Between lectures, society meetups, and late library weeks in ${city}, ${campus.shortName} students balance academic pressure with finding circles that share their pace.`;
    case 'Collegiate':
      return `Because collegiate life in ${city} naturally splits students across smaller colleges and societies, an open campus hub helps bridge departments and year groups.`;
    case 'Deemed':
      return `On a large residential campus like ${campus.shortName} in ${city}, it is easy to pass hundreds of students daily without meeting people who share your exact branch interests or study habits.`;
    case 'Private':
      return `Across ${campus.shortName}'s diverse departments and commuter-plus-hostel routines in ${city}, low-pressure spaces make it easier to meet peers for projects, workouts, or honest advice.`;
    default:
      return `Large public campuses like ${campus.shortName} in ${city} give students plenty of options, and having one calm place for campus discussions, study buddies, and archetypes helps cut through the noise.`;
  }
}

function getRegionalContext(campus: CampusData): string {
  if (CHHATTISGARH_SLUGS.has(campus.slug)) {
    return `Part of Othrhalff's Chhattisgarh campus cluster (covering Raipur, Naya Raipur, Bhilai, Durg, Bilaspur, and Raigarh), ${campus.shortName} connects students who share local exam schedules, fests, and city hangout spots.`;
  }
  if (campus.country === 'India') {
    const city = campus.location.split(',')[0].trim();
    return `Students around ${city} use campus hubs on Othrhalff alongside Google or email magic-link sign-in — no .edu-only barrier — while public confession boards stay readable without creating an account.`;
  }
  return `Othrhalff is an independent, browser-based community open to 18+ students at ${campus.shortName} in ${campus.country} with Google or email magic-link sign-in. Selecting a university organizes your feed without claiming institutional affiliation or enrolment verification.`;
}

function getRelatedGuides(campus: CampusData): CampusGuideLink[] {
  const guides: CampusGuideLink[] = [];

  if (campus.slug === 'east-west-university') {
    guides.push({
      label: 'EWU student guide',
      title: 'EWU Strangers and ways to meet students in Dhaka',
      href: '/blog/ewu-strangers-east-west-university-dhaka',
    });
  } else if (CHHATTISGARH_SLUGS.has(campus.slug)) {
    guides.push({
      label: 'Regional Guide',
      title: 'Chhattisgarh College Guide: NIT Raipur, Amity, IIT Bhilai & More',
      href: '/blog/chhattisgarh-college-guide-nit-raipur-amity-iit-bhilai',
    });
  } else if (campus.country === 'India') {
    guides.push({
      label: 'India Guide',
      title: 'Best Apps to Make Friends in College in India',
      href: '/blog/best-apps-to-make-friends-in-college-india',
    });
  } else {
    guides.push({
      label: 'Alternatives',
      title: 'Yik Yak & Fizz Alternatives for College Students',
      href: '/blog/yik-yak-and-fizz-alternatives-for-college-students',
    });
  }

  guides.push({
    label: 'Confessions',
    title: 'Anonymous College Confessions Guide & Safety Rules',
    href: '/blog/anonymous-college-confessions-india-guide',
  });

  guides.push({
    label: 'Study & Campus Life',
    title: 'How to Find Study Partners in College',
    href: '/blog/how-to-find-study-partners-in-college',
  });

  return guides;
}

export function getCampusEditorialCopy(campus: CampusData): CampusEditorialCopy {
  const h = hashSlug(campus.slug);
  const spotA = campus.popularTopics[0] || `${campus.shortName} Campus`;
  const spotB = campus.popularTopics[1] || 'Library Lawns';
  const spotC = campus.popularTopics[2] || 'Student Hangouts';
  const spotD = campus.popularTopics[3] || 'Exam Prep';
  const city = campus.location.split(',')[0].trim();

  const headlinePatterns: [string, string][] = [
    ['Find your circle at', campus.shortName],
    ['Between classes at', `${campus.shortName}.`],
    ['The honest side of', campus.shortName],
    ['Your people are at', `${campus.shortName}.`],
    ['Real conversations at', campus.shortName],
    ['Skip the small talk at', `${campus.shortName}.`],
    ['Beyond group chats at', campus.shortName],
    ['Quiet connections at', `${campus.shortName}.`],
    ['Study, talk, belong at', campus.shortName],
    ['Campus life unfiltered at', `${campus.shortName}.`],
  ];

  const taglinePatterns = [
    `From ${spotA} to late-night study runs — meet ${campus.shortName} peers, compare archetypes, and read candid campus tea.`,
    `A calmer space for ${campus.shortName} students in ${city} to find study partners, real friends, and honest discussions.`,
    `Built around the rhythms of ${campus.shortName}: ${spotA}, ${spotB}, and the conversations crowded group chats skip.`,
    `Discover classmates who share your vibe around ${spotA} and ${spotC}, without noisy feeds or follower clout.`,
    `Find study buddies before finals near ${spotB}, explore your campus archetype, and drop anonymous ${campus.shortName} thoughts.`,
    `One hub for ${campus.shortName} life in ${city} — peer discovery, personality guides, and a dedicated confession board.`,
    `Whether it is ${spotA}, ${spotD}, or between lectures, connect with ${campus.shortName} students in a browser with no app install required.`,
    `Compare communication archetypes, browse ${campus.shortName} tea, and meet peers around ${spotC} without superficial swiping.`,
  ];

  const titlePatterns = [
    `${campus.shortName} Student Community & Confessions`,
    `${campus.name} – Friends, Tea & Study Partners`,
    `${campus.shortName} Campus Hub: Tea & Peers`,
    `Meet ${campus.shortName} Students – Study & Tea`,
  ];

  const descPatterns = [
    `Explore the ${campus.name} hub in ${city}. Find study partners, friends, and anonymous ${campus.shortName} confessions around ${spotA} and ${spotB}.`,
    `Browse the ${campus.shortName} campus hub in ${campus.location}: topics like ${spotA} and ${spotC}, anonymous tea, and archetype guides.`,
    `${campus.name} community hub for ${city} students — study circles, campus topics (${spotA}, ${spotD}), and anonymous confessions.`,
  ];

  const [headlineLead, headlineAccent] = headlinePatterns[h % headlinePatterns.length];
  const tagline = taglinePatterns[h % taglinePatterns.length];
  const seoTitle = titlePatterns[h % titlePatterns.length];
  const seoDescription = descPatterns[h % descPatterns.length];

  const subline = `Looking for a study partner at ${campus.name} in ${campus.location}? Try a specific invitation like “Anyone revising after class on Thursday? Let’s each bring one question.” You can also browse campus topics like ${spotA}, ${spotB} and ${spotC}.`;
  const campusContext = `${getInstitutionNuance(campus)} ${getRegionalContext(campus)}`;

  const highlights: CampusEditorialCopy['highlights'] = [
    {
      title: `Anonymous ${campus.shortName} Tea`,
      detail: `Share a question about ${spotA} or ${spotC} without displaying your profile name or avatar. Leave out details that identify classmates.`,
      icon: 'message',
    },
    {
      title: `Study & Hangout Circles in ${city}`,
      detail: `Connect with ${campus.shortName} peers looking for exam prep, gym routines, coding clubs, or low-pressure coffee breaks near ${spotB} and ${spotD}.`,
      icon: 'users',
    },
    {
      title: 'Archetype & Compatibility Guides',
      detail: 'Answer eight questions about campus life, then compare how you and a friend like to study and make plans. You can play without signing in.',
      icon: 'sparkles',
    },
  ];

  const faqs: CampusEditorialCopy['faqs'] = [
    {
      question: `How do I join the ${campus.shortName} hub on Othrhalff?`,
      answer: `Sign in with Google or an email magic link at othrhalff.in/login (no .edu email required), select ${campus.name} in your profile setup, and explore your campus hub and confession board. Selecting a college organizes your feed and does not independently verify enrolment.`,
    },
    {
      question: `Can I read ${campus.shortName} confessions without an account?`,
      answer: `Yes. The ${campus.shortName} confession board at othrhalff.in/tea/${campus.slug} and the global confessions feed are publicly readable without signing in.`,
    },
    {
      question: `What topics are listed for ${campus.shortName}?`,
      answer: `Key landmarks and themes for ${campus.shortName} include ${campus.popularTopics.slice(0, 5).join(', ')}, alongside everyday college discussions like exams, hostel life, clubs, and finding study partners in ${city}.`,
    },
    {
      question: `Is Othrhalff officially affiliated with ${campus.name}?`,
      answer: `No. Othrhalff is an independent student platform and is not affiliated with, authorized by, or endorsed by ${campus.name}. The name is used only so students can find the relevant campus community.`,
    },
  ];

  const teaIntro = `This public board collects anonymous posts tagged for ${campus.name} in ${campus.location}. You might ask what a first-year student should know about ${spotA}, or share a memory of ${spotB}. Your profile name and avatar stay hidden, but anyone can read what you write.`;

  const teaGuidelines: string[] = [
    `Keep ${campus.shortName} discussions free of private students' full names, phone numbers, hostel room numbers, or identifying screenshots.`,
    `No harassment, threats, defamation, or doxxing — every board shares the same reporting and moderation rules.`,
    `Anonymous posting hides your identity on the public feed, not from server logs required for safety investigations or legal compliance.`,
  ];

  const teaFaqs: CampusEditorialCopy['teaFaqs'] = [
    {
      question: `How do I post anonymously on the ${campus.shortName} confession board?`,
      answer: `Open the global confessions feed at othrhalff.in/confessions or select ${campus.name} in your profile after signing in with Google or an email magic link. Your public display name and avatar are hidden on confession posts.`,
    },
    {
      question: `Why does the ${campus.shortName} tea board sometimes show zero posts?`,
      answer: `Othrhalff never backfills empty university boards with fake submissions or posts from other colleges. If nobody has tagged a post for ${campus.shortName} yet, it stays empty until a student posts.`,
    },
    {
      question: `Are ${campus.shortName} confessions end-to-end encrypted or untraceable?`,
      answer: `No. Traffic is encrypted in transit (HTTPS/TLS), and your name is hidden from other readers on the feed, but posts are stored server-side so moderation and legal safety obligations can be enforced.`,
    },
    {
      question: `What topics fit the ${campus.shortName} tea board?`,
      answer: `Students commonly share campus observations, exam-week vents, club notes, hostel life stories, and light questions around ${campus.popularTopics.slice(0, 4).join(', ')} in ${city}.`,
    },
  ];

  return {
    eyebrow: `${city} · ${campus.type} University`,
    headlineLead,
    headlineAccent,
    tagline,
    subline,
    campusContext,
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
    teaIntro,
    teaGuidelines,
    teaFaqs,
    relatedGuides: getRelatedGuides(campus),
  };
}
