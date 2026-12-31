import { orderedTypeCodes } from '../compatibility';
import { stories } from './campusStories';

export interface PersonalityType {
  code: string;
  name: string;
  archetype: string;
  tagline: string;
  traits: string[];
  communicationStyle: string;
  greenFlags: string[];
  bestMatches: string[];
  challengingMatches: string[];
  communicationPrompt: string;
}

export const personalityTypes: PersonalityType[] = [
  {
    code: 'INFP',
    name: 'The Idealist Dreamer',
    archetype: 'The Empathetic Visionary',
    tagline: 'Craves poetic emotional depth, quiet loyalty, and genuine authenticity.',
    traits: ['Deeply Empathetic', 'Creative', 'Values-Driven', 'Private & Loyal'],
    communicationStyle: 'Slow-burn, intense 1-on-1 conversations over crowded parties. Needs emotional safety before opening up completely.',
    greenFlags: ['Active listening without judgment', 'Respecting creative solitude', 'Spontaneous deep discussions at 2 AM'],
    bestMatches: ['ENFJ', 'ENTJ', 'INTJ', 'INFJ'],
    challengingMatches: ['ESTJ', 'ESTP'],
    communicationPrompt: 'What is an unspoken belief you hold about genuine friendship that most people disagree with?'
  },
  {
    code: 'INTJ',
    name: 'The Mastermind Strategist',
    archetype: 'The Intellectual Anchor',
    tagline: 'Values intellectual banter, direct communication, and ambitious mutual growth.',
    traits: ['Hyper-Analytical', 'Strategic', 'Independent', 'Fiercely Loyal'],
    communicationStyle: 'Direct and intentional. Hates games and small talk; looking for an intellectual equal who can challenge ideas.',
    greenFlags: ['High competence & ambition', 'Direct honesty with zero passive-aggression', 'Respecting boundaries & space'],
    bestMatches: ['ENFP', 'ENTP', 'INFJ', 'INFP'],
    challengingMatches: ['ESFP', 'ISFP'],
    communicationPrompt: 'What is a problem in the world you obsess over finding an elegant solution to?'
  },
  {
    code: 'ENFP',
    name: 'The Spark Visionary',
    archetype: 'The Free-Spirited Explorer',
    tagline: 'Brings infectious curiosity, magnetic warmth, and endless creative exploration.',
    traits: ['Charismatic', 'Curious', 'Warm', 'Spontaneous'],
    communicationStyle: 'Exciting, spontaneous adventures paired with midnight philosophical dives. Thrives when allowed to be unapologetically themselves.',
    greenFlags: ['Matching playful energy', 'Being emotionally grounded', 'Celebrating unconventional ideas'],
    bestMatches: ['INTJ', 'INFJ', 'INTP', 'ENTJ'],
    challengingMatches: ['ISTJ', 'ISFJ'],
    communicationPrompt: 'If we took off right now with no itinerary, where is the first place we explore?'
  },
  {
    code: 'INFJ',
    name: 'The Soul Guardian',
    archetype: 'The Mystical Empath',
    tagline: 'Perceptive, deeply loyal, seeking rare emotional and spiritual synchronicity.',
    traits: ['Intuitive', 'Compassionate', 'Insightful', 'Selectively Social'],
    communicationStyle: 'Looking for a once-in-a-lifetime connection. Can read rooms instantly and craves someone who sees beyond their quiet exterior.',
    greenFlags: ['Emotional intelligence', 'Consistent actions over sweet words', 'Appreciating quiet companionship'],
    bestMatches: ['ENTP', 'ENFP', 'INTJ', 'ENFJ'],
    challengingMatches: ['ESTP', 'ESFP'],
    communicationPrompt: 'What is something you understand about human nature that most people overlook?'
  },
  {
    code: 'INTP',
    name: 'The Logic Alchemist',
    archetype: 'The Abstract Thinker',
    tagline: 'Fascinated by theories, obscure knowledge, and calm, unpretentious companionship.',
    traits: ['Analytical', 'Objective', 'Original', 'Easygoing'],
    communicationStyle: 'Low-pressure, nerdy banter with zero social posturing. Loves discussing how things work and learning together.',
    greenFlags: ['Intellectual curiosity', 'Low emotional drama', 'Enjoying comfortable silence'],
    bestMatches: ['ENTJ', 'ENFJ', 'INFJ', 'ENFP'],
    challengingMatches: ['ESFJ', 'ISFJ'],
    communicationPrompt: 'What is a rabbit hole of research you fell down recently that blew your mind?'
  },
  {
    code: 'ENTP',
    name: 'The Playful Provocateur',
    archetype: 'The Idea Catalyst',
    tagline: 'Witty, quick-tongued, and energized by spirited debates and innovative chaos.',
    traits: ['Witty', 'Adaptable', 'Unconventional', 'Charismatic'],
    communicationStyle: 'Dynamic, witty, and verbally electric. The best first conversation is one where you argue playfully about everything from movies to philosophy.',
    greenFlags: ['Quick wit & sarcasm', 'Ability to disagree without taking it personally', 'Spontaneous energy'],
    bestMatches: ['INFJ', 'INTJ', 'INFP', 'ENFP'],
    challengingMatches: ['ISFJ', 'ISTJ'],
    communicationPrompt: 'Tell me a controversial opinion you have that you can defend for 20 minutes.'
  },
  {
    code: 'ENFJ',
    name: 'The Magnetic Mentor',
    archetype: 'The Heart Leader',
    tagline: 'Radiates warmth, empathy, and inspires those around them to reach their highest self.',
    traits: ['Warm', 'Supportive', 'Inspiring', 'Organized'],
    communicationStyle: 'Attentive and deeply committed. Remembers every detail about your dreams and loves making you feel seen and celebrated.',
    greenFlags: ['Kindness to strangers', 'Vulnerability', 'Shared desire to make an impact'],
    bestMatches: ['INFP', 'ISFP', 'INTP', 'INFJ'],
    challengingMatches: ['ISTP', 'ESTP'],
    communicationPrompt: 'What is a dream you’re working on that you don’t talk about often?'
  },
  {
    code: 'ENTJ',
    name: 'The Power Architect',
    archetype: 'The Visionary Builder',
    tagline: 'Driven, decisive, and seeking a dynamic collaborator to conquer life’s biggest goals with.',
    traits: ['Decisive', 'Ambitious', 'Strategic', 'Direct'],
    communicationStyle: 'High-standard, collaborative synergy. Values competence, growth mindset, and straightforward honesty.',
    greenFlags: ['Confidence without arrogance', 'Clear life vision', 'Holding your ground in debates'],
    bestMatches: ['INFP', 'INTP', 'INTJ', 'ENFP'],
    challengingMatches: ['ISFP', 'ISFJ'],
    communicationPrompt: 'What does your ideal lifestyle look like 3 years from today?'
  },
  {
    code: 'ISFP',
    name: 'The Aesthetic Soul',
    archetype: 'The Gentle Artist',
    tagline: 'Living in the sensory moment, deeply authentic, with an effortless aesthetic eye.',
    traits: ['Artistic', 'Present', 'Sensitive', 'Authentic'],
    communicationStyle: 'Sensory-rich experiences (music, food, nature, art). Values actions and unspoken presence far more than grand speeches.',
    greenFlags: ['Artistic appreciation', 'Giving space to breathe', 'Gentle, calm demeanor'],
    bestMatches: ['ESFJ', 'ENFJ', 'ESTJ', 'ESFP'],
    challengingMatches: ['INTJ', 'ENTJ'],
    communicationPrompt: 'What song or album feels like a soundtrack to your current chapter of life?'
  },
  {
    code: 'ISTP',
    name: 'The Quiet Artisan',
    archetype: 'The Calm Realist',
    tagline: 'Cool-headed, hands-on, and loves practical adventures without unnecessary drama.',
    traits: ['Practical', 'Calm', 'Independent', 'Problem-Solver'],
    communicationStyle: 'Actions over words. Prefers doing things together (road trips, cooking, sports) rather than texting all day.',
    greenFlags: ['Independence', 'Straightforwardness', 'Being comfortable doing activities side-by-side'],
    bestMatches: ['ESTJ', 'ESFJ', 'ENTJ', 'ISTJ'],
    challengingMatches: ['ENFJ', 'INFJ'],
    communicationPrompt: 'What is a hands-on skill or weird trick you’re surprisingly good at?'
  },
  {
    code: 'ESFP',
    name: 'The Radiance Star',
    archetype: 'The Joy Catalyst',
    tagline: 'Life of the party, bringing spontaneous laughter and vibrant energy to every room.',
    traits: ['Vibrant', 'Playful', 'Generous', 'Living in the Now'],
    communicationStyle: 'Fun, spontaneous, and high-energy campus hangouts. Loves surprises, social events, and making memories right now.',
    greenFlags: ['Fun-loving attitude', 'Being open to trying new things', 'Positive social vibes'],
    bestMatches: ['ISFJ', 'ISTJ', 'ISFP', 'ESFJ'],
    challengingMatches: ['INTJ', 'INFJ'],
    communicationPrompt: 'What is the most ridiculous, fun story that happened to you in college so far?'
  },
  {
    code: 'ESTP',
    name: 'The Dynamic Thrill-Seeker',
    archetype: 'The Bold Adventurer',
    tagline: 'Action-oriented, charismatic, and thrives in high-adrenaline moments.',
    traits: ['Bold', 'Charismatic', 'Direct', 'Perceptive'],
    communicationStyle: 'Direct pursuit, fast-paced interactions, and exciting activities. Keeps you on your toes with unexpected spontaneous campus adventures.',
    greenFlags: ['Boldness', 'Sense of humor', 'Ability to keep up with fast pace'],
    bestMatches: ['ISFJ', 'ISTJ', 'ESFP', 'ESTJ'],
    challengingMatches: ['INFP', 'INFJ'],
    communicationPrompt: 'What is the most spontaneous thing you’ve done on impulse that turned out amazing?'
  },
  {
    code: 'ISFJ',
    name: 'The Quiet Protector',
    archetype: 'The Devoted Anchor',
    tagline: 'Reliable, attentive, and remembers every small detail that makes you smile.',
    traits: ['Loyal', 'Considerate', 'Patient', 'Practical'],
    communicationStyle: 'Thoughtful gestures, consistent communication, and creating a comfortable, safe sanctuary for two.',
    greenFlags: ['Consistency & reliability', 'Manners and thoughtfulness', 'Appreciating small efforts'],
    bestMatches: ['ESFP', 'ESTP', 'ISFP', 'ESFJ'],
    challengingMatches: ['ENTP', 'INTP'],
    communicationPrompt: 'What is your favorite comfort tradition or routine that instantly resets your mood?'
  },
  {
    code: 'ISTJ',
    name: 'The Rock-Solid Pillar',
    archetype: 'The Loyal Guardian',
    tagline: 'Dependable, steady, and stands firmly by their promises through thick and thin.',
    traits: ['Dependable', 'Honest', 'Organized', 'Committed'],
    communicationStyle: 'Punctual, steady, and drama-free. Shows care through tangible support, acts of service, and unwavering loyalty.',
    greenFlags: ['Punctuality', 'Clear intentions', 'Respecting commitments'],
    bestMatches: ['ESFP', 'ESTP', 'ISFJ', 'ESTJ'],
    challengingMatches: ['ENFP', 'ENTP'],
    communicationPrompt: 'What is a personal rule or standard you never compromise on?'
  },
  {
    code: 'ESFJ',
    name: 'The Social Luminary',
    archetype: 'The Community Heart',
    tagline: 'Brings people together, creates harmony, and showers partners with heartfelt care.',
    traits: ['Caring', 'Harmonious', 'Social', 'Loyal'],
    communicationStyle: 'Warm, hospitable, and inclusive. Loves planning group hangouts, campus meetups, and celebrating shared milestones.',
    greenFlags: ['Being respectful to family & friends', 'Emotional generosity', 'Active appreciation'],
    bestMatches: ['ISFP', 'ISTP', 'ISFJ', 'ESFP'],
    challengingMatches: ['INTP', 'INTJ'],
    communicationPrompt: 'What makes you feel most genuinely appreciated in a friendship or team?'
  },
  {
    code: 'ESTJ',
    name: 'The Steadfast Captain',
    archetype: 'The Reliable Leader',
    tagline: 'Clear, capable, and builds stable, thriving partnerships with direct communication.',
    traits: ['Organized', 'Dedicated', 'Direct', 'Protective'],
    communicationStyle: 'Goal-oriented and transparent. No mind games—knows what they want and supports their partner’s life ambitions fully.',
    greenFlags: ['Clarity & reliability', 'Hard work ethic', 'Straightforward communication'],
    bestMatches: ['ISTP', 'ISFP', 'ISTJ', 'ESTP'],
    challengingMatches: ['INFP', 'INFJ'],
    communicationPrompt: 'What is a major goal you achieved through pure discipline that you’re proud of?'
  }
];

export interface CompatibilityPair {
  typeA: PersonalityType;
  typeB: PersonalityType;
  score: number;
  chemistryTier: 'Peak Synergy' | 'Dynamic Chemistry' | 'Complementary Balance' | 'Growth Catalyst';
  summary: string;
  strengths: string[];
  communicationTips: string[];
}

export function calculateCompatibility(codeA: string, codeB: string): CompatibilityPair {
  // The match lists are directional. Use the published guide's order for either input.
  const [first, second] = orderedTypeCodes(codeA, codeB);
  const typeA = personalityTypes.find(t => t.code === first) || personalityTypes[0];
  const typeB = personalityTypes.find(t => t.code === second) || personalityTypes[1];
  const normA = typeA.code;
  const normB = typeB.code;

  let score = 75;
  if (typeA.bestMatches.includes(normB)) score = 94;
  else if (typeA.challengingMatches.includes(normB)) score = 68;
  else score = 82;

  let chemistryTier: CompatibilityPair['chemistryTier'] = 'Dynamic Chemistry';
  if (score >= 90) chemistryTier = 'Peak Synergy';
  else if (score >= 80) chemistryTier = 'Dynamic Chemistry';
  else if (score >= 70) chemistryTier = 'Complementary Balance';
  else chemistryTier = 'Growth Catalyst';

  const sameType = normA === normB;
  const plans = normA[3] !== normB[3]
    ? 'Agree on a time to meet and leave the activity open. One of you gets a plan and the other gets room to improvise.'
    : normA[3] === 'J'
      ? 'Put a regular study session on the calendar and agree on how to reschedule during exams.'
      : 'Keep two options open for the weekend, then pick one over lunch on Friday.';
  const social = normA[0] !== normB[0]
    ? 'Meet before the club gathering so you get a quiet conversation as well as time with the group.'
    : normA[0] === 'I'
      ? 'A quiet library table and a short break together give you time to warm up without filling every silence.'
      : 'Try a group event together, then take a walk so you can finish the conversation you started there.';
  const decisions = normA[2] !== normB[2]
    ? 'When a classmate vents, ask “Do you want ideas or would you like me to listen?”'
    : normA[2] === 'T'
      ? 'Before settling a disagreement with a pros and cons list, ask what each person would miss about the other option.'
      : 'If you are both saying “anything works”, each write down one thing you actually want before you decide.';
  const attention = normA[1] !== normB[1]
    ? 'Try an example from a past paper, then explain the idea that connects it to the next chapter.'
    : normA[1] === 'N'
      ? 'Trade possible explanations for a tricky topic. Test your favourite against a specific example.'
      : 'Compare worked examples line by line. Take turns explaining why each step follows.';
  return {
    typeA,
    typeB,
    score,
    chemistryTier,
    summary: sameType
      ? `Two ${normA}s can share a preference and still want different things from a friendship. ${social}`
      : `For an ${normA} and an ${normB}, a good first experiment is planning one afternoon together. ${social}`,
    strengths: [
      `${normA} study idea. ${stories[normA].study}`,
      sameType ? 'Try the same task separately, then compare where each of you got stuck.' : `${normB} study idea. ${stories[normB].study}`,
      attention,
    ],
    communicationTips: [plans, decisions]
  };
}
