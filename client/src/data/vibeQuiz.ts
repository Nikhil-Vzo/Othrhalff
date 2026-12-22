import { personalityTypes } from '../seo/data/personalityTypes';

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

export const questions = [
  ['A lecture ends early. How do you recharge?', 'I', 'A quiet break', 'Head to my favourite spot with a book.', 'E', 'Find my people', 'See who’s getting chai at the canteen.'],
  ['Your club gets a small grant. What comes to mind first?', 'S', 'What we can do today', 'Check prices and see what we already have.', 'N', 'What we could invent', 'Imagine an event nobody has tried yet.'],
  ['Two teammates want the same role. Where do you start?', 'T', 'Agree on criteria', 'Compare what each person brings to the job.', 'F', 'Hear both stories', 'Ask why the role matters to each of them.'],
  ['A whole Saturday off campus. What’s your plan?', 'J', 'Set the itinerary', 'Pick a route and book a table by Friday.', 'P', 'See where we end up', 'Choose a starting point and follow our curiosity.'],
  ['You’ve just joined a new society. How do you settle in?', 'E', 'Work the room', 'Introduce myself to a few different groups.', 'I', 'Start small', 'Get to know one person over a shared task.'],
  ['A friend asks what you loved about a film. What do you tell them?', 'N', 'My theory', 'Explain what I think the ending meant.', 'S', 'A favourite scene', 'Describe the shot and the song I still remember.'],
  ['A friend asks you to review their presentation. What comes first?', 'F', 'Build their confidence', 'Ask what they’re nervous about and start there.', 'T', 'Test the argument', 'Find the claim that needs stronger evidence.'],
  ['Your assignment is due in two weeks. How do you begin?', 'P', 'Experiment first', 'Try a couple of angles before committing.', 'J', 'Map it out', 'Set smaller deadlines for research and writing.'],
  ['You’ve got exciting news between classes. What feels natural?', 'I', 'Let it sink in', 'Take a moment before telling a close friend.', 'E', 'Share the buzz', 'Call the group so we can celebrate together.'],
  ['You’re learning a new subject. What helps it click?', 'S', 'A worked example', 'Follow a real case from start to finish.', 'N', 'The bigger picture', 'Connect the idea to something from another class.'],
  ['Your flatmates disagree about exam-week noise. What feels fair?', 'F', 'Make room for individual needs', 'Find out who needs extra rest or rehearsal time.', 'T', 'Use a consistent rule', 'Set quiet hours that apply to everyone.'],
  ['Someone you like suggests meeting after class. What’s your reply?', 'J', 'Make it definite', '“Four at the library steps?”', 'P', 'Keep it open', '“Text me when you’re free and we’ll decide.”']
] as const;

export function scoreQuiz(answers: string) {
  if (answers.length !== questions.length) return;
  const code = axes.map(({ pair }) =>
    answers.split(pair[0]).length - 1 >= 2 ? pair[0] : pair[1]
  ).join('');
  return personalityTypes.find(t => t.code === code);
}

export function pairing(a: string, b: string) {
  return '/compatibility/' + [a, b].sort().join('-and-').toLowerCase();
}
