import { personalityTypes } from '../seo/data/personalityTypes';
import { compatibilitySlug } from '../seo/compatibility';

export const partnerAdvice: Record<string, string> = {
  INFP: 'You may click with someone who asks about the stories behind your favourite songs and gives you time to open up. Try a quiet walk after class.',
  INTJ: 'You may enjoy someone who questions your ideas, respects your time alone and makes clear plans. Suggest a strategy game over coffee.',
  ENFP: 'Look for someone who gets excited about your ideas and helps you make one happen. Invite them to try a campus event neither of you has been to.',
  INFJ: 'You may feel close to someone who remembers small details and shares what matters to them. A long conversation after a film is a good place to start.',
  INTP: 'Try spending time with someone who likes following a question down a rabbit hole and is comfortable with quiet stretches. Trade puzzles between lectures.',
  ENTP: 'You might enjoy a playful sparring partner who knows when to put the debate aside and listen. Try arguing opposite sides of a silly question over lunch.',
  ENFJ: 'Look for someone who checks in on you as readily as you check in on others. Let them plan the next outing and notice what they choose.',
  ENTJ: 'You may appreciate someone who takes initiative and is direct about their own goals. Pick a shared challenge and take turns leading it.',
  ISFP: 'You might feel most yourself with someone who notices what you make and gives you room to improvise. Try a photo walk together.',
  ISTP: 'You may enjoy a partner who can share an activity without filling every silence. Build or fix something together and see how you divide the work.',
  ESFP: 'Look for someone who enjoys your energy in a crowd and checks in when the room clears. Try a gig followed by a late snack for two.',
  ESTP: 'You may click with a partner who likes a little friendly competition and communicates their limits. Try a casual game on the campus courts.',
  ISFJ: 'You may feel appreciated by someone who notices the effort you put into everyday things and returns it. Take turns bringing a favourite snack to study sessions.',
  ISTJ: 'Look for someone who follows through on small promises and tells you when plans change. A regular library date could work well.',
  ESFJ: 'You may enjoy a partner who makes guests feel welcome and helps with the work behind the scenes. Organise a small dinner together.',
  ESTJ: 'You might appreciate someone who shares responsibility and tells you what they want. Plan a day out with each of you choosing one stop.'
};

export const axes = [
  { pair: 'IE', name: 'Social energy', labels: ['Quiet time', 'Company'], bridge: 'Try meeting one-on-one before joining the group.', same: ['Save some quiet time together after class.', 'Plan a group night and make time to talk one-on-one too.'] },
  { pair: 'SN', name: 'Attention', labels: ['Details', 'Possibilities'], bridge: 'One of you can pitch the big idea and the other can pick a first step.', same: ['Try a practical project you can finish together.', 'Trade wild ideas, then pick one to actually try.'] },
  { pair: 'TF', name: 'Decisions', labels: ['Reasoning', 'Values'], bridge: 'When one of you vents, ask “Do you want advice or a listening ear?”', same: ['After weighing the options, check how each of you feels.', 'Name what matters to each of you before agreeing to a compromise.'] },
  { pair: 'JP', name: 'Plans', labels: ['Structure', 'Flexibility'], bridge: 'Book a time to meet, then leave the rest of the evening open.', same: ['Put a recurring coffee date on the calendar.', 'Leave a free afternoon for a spontaneous outing.'] }
] as const;

// Each preference appears in one individual question and two paired scenarios.
export const questions = [
  { prompt: 'Class ends early. How do you recharge?', options: [
    ['I', 'A quiet break'], ['E', 'Chai with friends']
  ] },
  { prompt: 'After a film, what sticks with you?', options: [
    ['S', 'A vivid scene'], ['N', 'What the ending meant']
  ] },
  { prompt: 'A friend is stressed. What’s your first move?', options: [
    ['T', 'Help solve the problem'], ['F', 'Listen to how they feel']
  ] },
  { prompt: 'A free Saturday. What’s your plan?', options: [
    ['J', 'Book a spot in advance'], ['P', 'Decide on the day']
  ] },
  { prompt: 'How would you plan a club event?', options: [
    ['IS', 'Draft a checklist alone'], ['EN', 'Brainstorm with the group'],
    ['IN', 'Sketch a theme on my own'], ['ES', 'Sort logistics with the team']
  ] },
  { prompt: 'Which part of a project feels like you?', options: [
    ['NT', 'Test a new theory'], ['SF', 'Help a teammate with a task'],
    ['ST', 'Check the facts'], ['NF', 'Imagine who it could help']
  ] },
  { prompt: 'Your group can’t pick a dinner spot. You…', options: [
    ['FJ', 'Book everyone’s favourite'], ['TP', 'Compare prices on the way'],
    ['FP', 'See what people feel like later'], ['TJ', 'Reserve the best deal now']
  ] },
  { prompt: 'What’s your ideal study session?', options: [
    ['EP', 'An impromptu group session'], ['IJ', 'A solo library time slot'],
    ['EJ', 'A weekly study group'], ['IP', 'Study alone when I feel ready']
  ] }
] as const;

export function scoreQuiz(answers: string[]) {
  if (answers.length !== questions.length ||
      answers.some((vote, i) => !questions[i].options.some(([key]) => key === vote))) return;
  const code = axes.map(({ pair }) =>
    answers.filter(vote => vote.includes(pair[0])).length >= 2 ? pair[0] : pair[1]
  ).join('');
  return personalityTypes.find(type => type.code === code);
}

export function pairing(a: string, b: string) {
  return '/compatibility/' + compatibilitySlug(a, b);
}
