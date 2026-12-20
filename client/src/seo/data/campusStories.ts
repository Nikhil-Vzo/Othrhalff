export const stories: Record<string, {
  scene: string;
  friends: string;
  study: string;
  invitation: string;
  guide: string;
}> = {
  INFP: {
    scene: "You save the line everyone else cut from the college magazine. A week later it becomes the title of the issue.",
    friends: "Look for a small reading circle or a songwriting session. Sharing something unfinished with one person can be an easier first step than introducing yourself to a room.",
    study: "Start a revision page with a question you care about. Use a ten-minute timer to get a rough answer down before you edit the wording.",
    invitation: "I’m swapping one favourite paragraph with a friend over tea. Want to bring yours?",
    guide: 'infp-intj-enfp-infj-campus-compatibility-guide'
  },
  INTJ: {
    scene: "You can see the bottleneck in a six-week project before anyone has opened a calendar.",
    friends: "Try a strategy game night with a regular table. A second game gives you a natural reason to talk again, especially if you disagree about the first move.",
    study: "Sketch the final submission, then find the part that could derail it. Show your plan early so a teammate can point out what you missed.",
    invitation: "Can I run my project plan past you? I want someone to find the hole in it.",
    guide: 'infp-intj-enfp-infj-campus-compatibility-guide'
  },
  ENFP: {
    scene: "You introduce the singer from your lab to the friend who writes lyrics. By dinner they have a rehearsal booked.",
    friends: "An open mic gives you room to wander between groups. Choose one conversation you want to continue and send a specific invitation while the idea is fresh.",
    study: "Keep a parking page for new ideas. Finish one practice question with a friend before opening the page again.",
    invitation: "There’s a student gig on Friday. Want to pick one song each before we go?",
    guide: 'infp-intj-enfp-infj-campus-compatibility-guide'
  },
  INFJ: {
    scene: "When a usually talkative classmate leaves rehearsal early, you are the one who checks in quietly afterwards.",
    friends: "Try a peer mentoring session or a small film discussion. Give yourself time after the meeting to decide who you want to know better.",
    study: "Turn the chapter into a single map of causes and effects. Explain it to a partner, then let them choose a detail that could change your interpretation.",
    invitation: "That ending stayed with me. Fancy a walk after the screening to talk it through?",
    guide: 'infp-intj-enfp-infj-campus-compatibility-guide'
  },
  INTP: {
    scene: "A throwaway question in a lecture sends you looking for a counterexample all afternoon.",
    friends: "Bring the puzzle to a coding club or a board game table. Leave a pause after asking it so somebody else can enjoy figuring it out too.",
    study: "Set a stopping rule before you research. Once you can solve two unfamiliar problems, write the answer you would actually submit under exam conditions.",
    invitation: "I found a weird exception to today’s rule. Can you see where my reasoning breaks?",
    guide: 'entp-intp-entj-enfj-college-dynamics'
  },
  ENTP: {
    scene: "The society has always sold tickets the same way. You want to know what happens if the audience sets the price.",
    friends: "Try a debate practice where swapping sides is part of the game. Outside the room, check whether a friend wants a challenge or simply wants to be heard.",
    study: "Ask a partner to defend a claim while you test it with examples. Switch roles halfway through and write one conclusion you both accept.",
    invitation: "Want to argue the other side of my presentation for ten minutes? We can swap after.",
    guide: 'entp-intp-entj-enfj-college-dynamics'
  },
  ENFJ: {
    scene: "You notice the new volunteer standing outside the circle and find them a first task with someone friendly.",
    friends: "A buddy programme lets you bring people together. Leave one evening free to meet a friend without organising anything for the group.",
    study: "Teach a short concept to a partner. Ask them to teach the next one back so your own gaps get time as well.",
    invitation: "A couple of us are practising for the viva. Want to take turns asking questions?",
    guide: 'entp-intp-entj-enfj-college-dynamics'
  },
  ENTJ: {
    scene: "When a pitch is due on Monday, you have a first draft deadline and a backup speaker by Friday lunch.",
    friends: "Take on a small event with a co-organiser. Let them choose how to run their half, including the decisions you would have made differently.",
    study: "Plan backwards from the exam. Before fixing the schedule, ask everyone which topic needs an extra day and build that into the plan.",
    invitation: "Can we do a timed pitch after class? You choose what we should cut.",
    guide: 'entp-intp-entj-enfj-college-dynamics'
  },
  ISFP: {
    scene: "You notice that the light in the corridor makes a better portrait than the expensive backdrop upstairs.",
    friends: "A photo walk offers company and quiet in the same hour. Swap one favourite shot on the way back and ask what caught the other person’s eye.",
    study: "Turn a process into a storyboard. Cover the captions and explain each frame aloud to check which steps you actually remember.",
    invitation: "The courtyard looks incredible just before sunset. Want to do a ten-minute photo walk?",
    guide: 'isfp-istp-esfp-estp-college-life-guide'
  },
  ISTP: {
    scene: "The projector freezes. While everyone debates the slides, you work out which connection failed.",
    friends: "Join a repair session or a practical workshop. Let someone try your fix themselves so you have a reason to compare approaches.",
    study: "Rebuild an example from scratch, changing one input at a time. Write down why it worked before moving on to the next problem.",
    invitation: "I’ve got the prototype running. Want to see if we can break it before the demo?",
    guide: 'isfp-istp-esfp-estp-college-life-guide'
  },
  ESFP: {
    scene: "You turn a quiet rehearsal into a room full of people willing to try the chorus.",
    friends: "Pick an event with a live audience. After the room empties, invite one person to sit down for a snack and hear what the show felt like to them.",
    study: "Rehearse a topic as a two-minute live explanation. Have a friend interrupt with questions, then spend five quiet minutes correcting your notes.",
    invitation: "Want to take the first round at quiz night together? I’ll do the introductions.",
    guide: 'isfp-istp-esfp-estp-college-life-guide'
  },
  ESTP: {
    scene: "When the field is double-booked, you find a spare court and get a smaller game going.",
    friends: "Try an intramural team where you can join a practice straight away. Ask the newest player what pace would make the session fun for them.",
    study: "Run a timed challenge, then slow down for a second pass. Record which marks you lost by rushing and which facts you need to revisit.",
    invitation: "There’s a free court until five. Want to play a short doubles match?",
    guide: 'isfp-istp-esfp-estp-college-life-guide'
  },
  ISFJ: {
    scene: "You bring the extra copy of the lab sheet because you remember who missed the class.",
    friends: "A weekly volunteer shift makes it easy to get to know people over time. Tell one person what you could use help with this week too.",
    study: "Collect the mistakes you made on the last sheet. Trade one corrected example each with a friend rather than preparing the entire group’s notes.",
    invitation: "I missed the first example on Thursday. Can we swap notes before lab?",
    guide: 'isfj-istj-esfj-estj-campus-friendships'
  },
  ISTJ: {
    scene: "Your teammates know exactly where to find the version of the report everyone agreed to submit.",
    friends: "Make a standing plan around something you enjoy, like a weekly chess game. Give your friend a chance to change the routine once in a while.",
    study: "Use a short checklist of topics and a past paper. Add one question in an unfamiliar format to check whether the method transfers.",
    invitation: "I’m doing the Saturday paper at ten. Want to compare our answers at eleven?",
    guide: 'isfj-istj-esfj-estj-campus-friendships'
  },
  ESFJ: {
    scene: "You remember who commutes, who finishes lab late and which canteen table fits everyone.",
    friends: "Host a regular lunch where people can come and go. Ask somebody else to send the next invitation so you get to turn up as a guest.",
    study: "Give each person a topic to bring to revision. Start with a short individual exercise so the quieter students have an answer ready.",
    invitation: "We’re trying a lunch table for people from different sections. Want me to save you a seat?",
    guide: 'isfj-istj-esfj-estj-campus-friendships'
  },
  ESTJ: {
    scene: "When a class trip is stuck in a hundred-message thread, you put the two workable options to a vote.",
    friends: "Try a logistics shift with a clear finish time. Ask a teammate to take the lead on one decision and take a real break when the job is done.",
    study: "Break the syllabus into visible milestones. Schedule a short review midway through so the group can adjust the plan if a topic takes longer.",
    invitation: "I can book a study room for Thursday. Which two topics should we tackle first?",
    guide: 'isfj-istj-esfj-estj-campus-friendships'
  }
};
