export interface BlogPost {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  publishedDate: string;
  modifiedDate: string;
  readTime: string;
  author: {
    name: string;
    role: string;
    organization?: boolean;
    avatar: string;
  };
  category: 'Campus Culture' | 'Guides' | 'Mental Health' | 'Product' | 'Personality';
  featuredImage: string;
  excerpt: string;
  content: string[];
  faqs: {
    question: string;
    answer: string;
  }[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'ometv-vs-monkey',
    title: "OmeTV vs Monkey when you want a friend on the call",
    metaTitle: "OmeTV vs Monkey | Solo, Squad and campus chat",
    metaDescription: "Compare Monkey Squad, OmeTV profiles and Chatroulette language preferences. Pick a video chat app for a friend, a language exchange or a campus connection.",
    keywords: ["OmeTV vs Monkey","Monkey Squad","OmeTV alternatives"],
    publishedDate: "2026-12-30",
    modifiedDate: "2026-12-30",
    readTime: "2 min read",
    author: { name: 'OthrHalff Editorial Team', role: 'Student guides', avatar: '/favicon.png', organization: true },
    category: "Guides",
    featuredImage: "/blog/covers/ometv-vs-monkey.png",
    excerpt: "If you and your roommate want to meet someone together, Monkey has the clearest fit. Its Squad mode lets you join a friend. If you usually start alone and want to find a familiar face again, look at the friends and profiles available when you sign in to OmeTV.",
    content: [
      "The difference matters about five minutes into a call. You have finally met someone who likes the same obscure band. Can you bring a friend into the experience? Could you talk again tomorrow? Here is how to choose before you switch on your camera.",
      "### Two friends, one introduction",
      "Monkey offers Solo and Squad. Pick Squad when the idea is to meet people with a friend. Agree on an exit signal first. A quick “next?” in your own chat is enough for either of you to end an awkward conversation without having to explain why on camera.",
      "For a first question, try “What song would get everyone at your college singing?” Both roommates have something to contribute, and the other person can answer without naming their school.",
      "### When you want a second conversation",
      "OmeTV describes profiles and friends as sign-in features. If someone recommends a film and you want to compare notes later, ask whether they want to connect there before leaving the chat. A random rematch is a poor backup plan.",
      "Monkey also supports text during video conversations. That helps when you want to spell a song title or share the name of a book. It still takes place in a video conversation, so check what your camera shows.",
      "### When neither is your best option",
      "For ten minutes of Spanish practice, Chatroulette lists language and country preferences. You could agree to spend five minutes speaking each language. A country preference alone tells you little about which languages a person speaks.",
      "For a badminton partner after class, start closer to home. On OthrHalff, check your campus and look for a profile with a shared interest. A question about an open court gives the conversation a reason to continue.",
      "### What this comparison covers",
      "We checked the services’ public feature descriptions on 30 December 2026. We did not benchmark wait times, paid upgrades or moderation response times. Check the controls on your device before joining a call."
    ],
    faqs: [
      {question: "Can I use Monkey with a friend?",answer: "Yes. Choose Squad to chat with a friend. Solo is the individual option."},
      {question: "Which OmeTV alternative has language preferences?",answer: "Chatroulette lists language preferences for random matching. It cannot guarantee a particular conversation."},
      {question: "Can I pick my university on a random video call?",answer: "None of the random matching tools reviewed here guarantees a classmate. Start with a campus directory if the university matters."}
    ]
  },
  {
    slug: 'fizz-vs-yik-yak-vs-reddit',
    title: "Fizz, Yik Yak or Reddit? Where to ask a campus question",
    metaTitle: "Fizz vs Yik Yak vs Reddit for college students",
    metaDescription: "Compare campus access, anonymous posting and who can answer on Fizz, Yik Yak, Reddit and OthrHalff, from lost keys to questions about a course.",
    keywords: ["Fizz alternatives","Fizz vs Yik Yak","college Reddit"],
    publishedDate: "2026-12-30",
    modifiedDate: "2026-12-30",
    readTime: "2 min read",
    author: { name: 'OthrHalff Editorial Team', role: 'Student guides', avatar: '/favicon.png', organization: true },
    category: "Campus Culture",
    featuredImage: "/blog/covers/fizz-vs-yik-yak-vs-reddit.png",
    excerpt: "You left a blue water bottle in a lecture hall. Your roommate wants to know whether an elective involves weekly presentations. You both need campus advice, but the useful audience for each question is different.",
    content: [
      "For a lost item, look for students near the room right now. For the elective, you want someone who took the course last term. That distinction is a better starting point than the size of an app.",
      "### Fizz for a school or nearby community",
      "Fizz lists both private school communities and nearby communities. Check which one you have open. A post asking whether the library printer works belongs with people who can walk over and check. A question about a bus diversion might benefit from a wider local audience.",
      "If the post is about a lost item, leave one identifying detail out. You can ask the person who replies to describe the sticker on the bottle.",
      "### Yik Yak for a college feed",
      "Yik Yak requires a verified .edu address for college feeds. Its FAQ describes anonymous posting, comments and messaging. An optional username changes how recognisable your activity may be. Check your profile before posting something personal.",
      "If your campus issues a different email domain, look at access requirements before writing a long post. A working university inbox and an eligible .edu address are different things.",
      "### Reddit for a question that lasts beyond today",
      "Reddit communities are organised around topics and run by their users. In a university subreddit, search the course code and the semester first. You may find a discussion by someone who already sat the final.",
      "Check the date and ask what has changed. “Did the autumn section still have weekly presentations?” gives a former student something concrete to answer. Consult the current course outline before changing your timetable.",
      "### Where an open campus board fits",
      "OthrHalff lets you read public campus boards before signing in. Look at the last few questions and whether they received useful replies. Anyone can read a public post, so leave out names, student IDs and private schedules.",
      "We compared published features and access requirements on 30 December 2026. Activity varies by school. If the last useful reply was months ago, take a time-sensitive question to a class group or the relevant campus office."
    ],
    faqs: [
      {question: "How does Fizz compare with competing anonymous campus platforms?",answer: "Fizz offers school and nearby communities. Yik Yak gates college feeds with .edu verification. OthrHalff has publicly readable campus boards. Choose based on who should see your question."},
      {question: "Is a university subreddit an official university channel?",answer: "A school name alone does not establish that. Check the community description and confirm important notices with the university."}
    ]
  },
  {
    slug: 'ewu-strangers-east-west-university-dhaka',
    title: "Looking for EWU Strangers? A guide to meeting people at East West University",
    metaTitle: "EWU Strangers and campus groups in Dhaka",
    metaDescription: "Find the East West University campus board in Dhaka, check official EWU clubs and use three practical introductions to meet classmates in Aftabnagar.",
    keywords: ["EWU strangers","East West University Dhaka","EWU confessions"],
    publishedDate: "2026-12-30",
    modifiedDate: "2026-12-30",
    readTime: "2 min read",
    author: { name: 'OthrHalff Editorial Team', role: 'Student guides', avatar: '/favicon.png', organization: true },
    category: "Campus Culture",
    featuredImage: "/blog/covers/ewu-strangers-east-west-university-dhaka.png",
    excerpt: "If you searched for “EWU strangers” after your first day in Aftabnagar, you might be looking for a particular group, a confession board or simply someone to have lunch with. This guide is for East West University in Dhaka, Bangladesh.",
    content: [
      "OthrHalff runs an independent campus hub. We do not operate a group called EWU Strangers or speak for the university. For a specific group invitation, check the organiser’s own page or ask a class representative to confirm the link.",
      "### Find the right conversation",
      "Start with the official EWU clubs directory if you want an activity that meets regularly. Pick one group whose meetings would still interest you if you arrived alone. Ask whether the next session is open to visitors and whether you need to register.",
      "For student opinions, browse the EWU campus board first. Check the dates before expecting a quick response. A quiet feed can still be a place to leave a useful question for the next person.",
      "### Three messages you can actually send",
      "For a study partner, try “I’m working through the first problem set this week. Anyone want to compare approaches for twenty minutes after class?” Add the course code if it helps people recognise the assignment.",
      "For a club, try “I missed the first meeting. Is there a small task a newcomer can help with at the next one?” A specific job gives you a reason to talk to the same people twice.",
      "For a gap between classes, try “Where do people go near campus for a quick lunch when they have less than an hour?” Ask for recommendations first. You can suggest going together if the conversation feels comfortable.",
      "### Keep the public part small",
      "A post that combines a class section, a route home and a regular departure time can identify someone without naming them. Keep exact plans out of a public feed. Agree on a busy campus meeting spot privately if you both want to meet.",
      "For timetable changes, fees or registration deadlines, go straight to EWU. A classmate can tell you how a course felt. The university can tell you which requirements apply this term."
    ],
    faqs: [
      {question: "Is this the official EWU Strangers group?",answer: "No. It is an independent student guide. The university’s own clubs directory is linked below."},
      {question: "Can I read EWU confessions without an account?",answer: "Yes. Public posts on the East West University board are readable without signing in. An empty board means there are no posts to show."}
    ]
  },
  {
    slug: 'infj-vs-infp-college-friendships',
    title: "INFJ vs INFP in college when one friend needs a plan",
    metaTitle: "INFJ vs INFP in college | Friendship and study habits",
    metaDescription: "Try three practical ways to handle group projects, last-minute invitations and quiet weeks with an INFJ or INFP college friend.",
    keywords: ["INFJ college","INFP college","INFJ vs INFP"],
    publishedDate: "2026-12-30",
    modifiedDate: "2026-12-30",
    readTime: "2 min read",
    author: { name: 'OthrHalff Editorial Team', role: 'Student guides', avatar: '/favicon.png', organization: true },
    category: "Personality",
    featuredImage: "/blog/covers/infj-vs-infp-college-friendships.png",
    excerpt: "Two friends leave the library agreeing to study together on Saturday. One puts 10 a.m. in the calendar. The other thinks they will decide over breakfast. By noon, both feel stood up.",
    content: [
      "If you have been comparing INFJ and INFP results, this is a useful place to start. What did each person think they had agreed to? A four-letter result cannot answer that question for either of you.",
      "### The last letter and the Saturday problem",
      "In the Myers-Briggs framework, J and P describe preferences for structure or flexibility in the outside world. A person who likes plans can still love a surprise. Someone who likes options can be the first person to submit an assignment.",
      "Try a fixed start with a flexible ending. “Library at ten for one practice paper. We can decide about lunch afterwards.” Both people know when to show up, and neither has committed the entire day.",
      "### When a group project keeps changing",
      "One teammate wants to settle the presentation topic tonight. Another has just found a much better example. Before calling anyone rigid or indecisive, separate the decision that holds up the group from the part that can change.",
      "Agree on the central question now. Leave one slide open for new evidence until Thursday. If a new example arrives, the rest of the group can keep working without rebuilding the deck.",
      "### When a quiet week feels personal",
      "After a week of short replies, a personality label can make an ordinary scheduling problem feel permanent. Ask a question that leaves room for an honest answer. “Want company on the walk back, or would you rather catch up after exams?”",
      "If your friend asks for space, respect it. If the same problem keeps recurring, talk about the behaviour you noticed and what would help next time.",
      "### Compare answers with a friend",
      "On Vibe, INFJ is the Soul Guardian and INFP is the Idealist Dreamer. Take the eight questions separately, then pick one answer that surprised you. Ask when your friend would have picked the other option. That exception often tells you more than the label."
    ],
    faqs: [
      {question: "Can an INFJ and an INFP be good roommates?",answer: "Yes. Talk through visitors, sleep, cleaning and shared costs before deciding. A personality result cannot settle those details."},
      {question: "Is Vibe an official MBTI assessment?",answer: "No. Vibe is an informal campus quiz. Use it to start a conversation, not to diagnose someone or predict a relationship."}
    ]
  },
  {
    slug: 'why-swipe-apps-failed-college-students',
    title: 'Why swiping feels like homework after a week of lectures',
    metaTitle: 'Swipe Fatigue in College: 3 Ways to Reset',
    metaDescription: 'If every match starts with “hey” and goes nowhere, try a different profile, a smaller goal and a better reason to send the first message.',
    keywords: [
      "Swipe fatigue",
      "Tinder",
      "Hinge",
      "Bumble",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-08-30',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Campus Culture',
    featuredImage: '/blog/covers/why-swipe-apps-failed-college-students.png',
    excerpt: 'You have twelve matches, three identical “what branch?” conversations and no idea who you wanted to meet. Before opening the next profile, pick one thing you would genuinely like to do this week.',
    content: [
      "### Give the next conversation a destination",
      "Maybe you want to see the photography exhibition on Friday. Put that in your bio for a few days. A student who knows nothing about photography can still ask where it is. Someone who already went can tell you which prints to look for.",
      "Try **“I’m going to the student exhibition after Friday lab. Which photo should I look for?”** The question still works if the other person cannot make it.",
      "### Choose a different starting point",
      "A dating profile makes sense if you want a date. Tinder offers College Mode at eligible institutions, while Hinge lets you respond to a specific photo or prompt. If your actual goal is a team for quiz night, a campus discussion can reach several interested people at once.",
      "On OthrHalff, choose Campus when the plan depends on being in the same place. Try Global for a conversation that can travel, like comparing portfolios or practising a language.",
      "### Try one week with a stopping rule",
      "On Monday, update one line of your bio. On Wednesday, follow up on one detail from a conversation you enjoyed. By Sunday, ask whether you found anything you actually wanted to do.",
      "If the answer is no, change the setting. Take that same question to the exhibition desk or your department group. Closing the app is a perfectly good outcome."
    ],
    faqs: [
      {
        "question": "What can I say instead of “hey”?",
        "answer": "Pick a detail the person chose to share. “You mentioned film photography. Where do you get rolls developed?” gives them a clear starting point."
      },
      {
        "question": "Can I use OthrHalff without looking for a date?",
        "answer": "Yes. Choose a friendship or study preference during setup and add an activity you enjoy to your profile."
      }
    ]
  },
  {
    slug: 'how-to-find-study-partners-in-college',
    title: 'How to find a study partner when you know nobody in class',
    metaTitle: 'How to find a study partner in college',
    metaDescription: 'Use these three messages to find a study partner after a lecture, in a class chat or on OthrHalff. Includes a simple plan for a first exam circle.',
    keywords: [
      "Study partners",
      "Discord",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-08-31',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Guides',
    featuredImage: '/blog/covers/how-to-find-study-partners-in-college.png',
    excerpt: 'A message asking “Anyone studying?” is easy to scroll past. A message naming the paper, one difficult question and an end time gives someone a way to say yes.',
    content: [
      "### Ask the person packing up beside you",
      "Wait until the lecturer finishes. Point to the part you struggled with and ask which example they used. If you both got stuck, try **“I’m going to office hours tomorrow. Want to compare our attempts before we go?”**",
      "This works even if you missed the first month of class. It gives both people a useful reason to arrive and a comfortable way to leave.",
      "### Put a small invitation in the class group",
      "“Signals and Systems, unit three. I’m revising convolution in the library from two to three on Thursday. Two seats open. Bring one question that confused you.”",
      "If you are posting publicly, keep the exact table and personal contact details private. If ten people reply, make two circles and exchange one useful explanation afterwards.",
      "### Search outside your section",
      "On OthrHalff, select Study Partner and add the topic to your bio. Students in other branches may be taking the same maths paper under another name. Mention the topic alongside your course code so they can recognise it.",
      "### Give the first circle a job",
      "Ask one person to bring a past question, one to work it on paper and one to check the reasoning. Switch roles on the next question. End by writing what each person can now do without the group.",
      "If someone misses the meeting, send them the next topic. Nobody should need a perfect attendance record to rejoin."
    ],
    faqs: [
      {
        "question": "What if I commute and cannot stay after class?",
        "answer": "Offer the gap between lectures or a short online session. Include your departure time in the invitation."
      },
      {
        "question": "How do I find a partner for a niche subject?",
        "answer": "Search for a shared skill such as Python or statistics. Ask which method or syllabus the other student uses before meeting."
      }
    ]
  },
  {
    slug: 'anonymous-campus-confessions-culture',
    title: 'What makes a campus confession worth replying to?',
    metaTitle: 'Campus confession examples that start good conversations',
    metaDescription: 'Read three fictional college confessions before and after editing. Learn to invite replies without naming classmates or turning uncertainty into gossip.',
    keywords: [
      "Campus confessions",
      "Yik Yak",
      "Jodel",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-09-01',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Campus Culture',
    featuredImage: '/blog/covers/anonymous-campus-confessions-culture.png',
    excerpt: 'A first-year student writes, “I ate lunch alone again.” Someone replies, “Same. Which canteen?” In two lines an observation has become an invitation. What made it easy to answer?',
    content: [
      "### Leave room for another person",
      "A long account of a bad lunch can be hard to respond to. Try ending with a question someone can answer from experience. **“Where do you sit when you’re eating alone and wouldn’t mind company?”**",
      "A reply could be as small as “the long table near the window”. It gives the writer something to try tomorrow without asking anyone to share a private story.",
      "### Turn a rumour into a question",
      "An anonymous claim that the festival is cancelled can travel faster than a correction. Ask “Where is the organising team posting timetable changes?” A link to the official notice helps everyone who sees the thread later.",
      "If someone posts a screenshot, check whether it includes private names, numbers or messages before you consider sharing it. A link to a public announcement is easier to verify.",
      "### Write a thank-you that leaves people their privacy",
      "“To the person who stayed after rehearsal to help me carry the keyboard, you saved my evening.” That is enough. You can leave out the hostel, route home and precise time.",
      "### Reply without trying to solve the mystery",
      "If someone confesses they are struggling with group work, share the sentence that helped you start a difficult conversation. Guessing who wrote the post makes the next person less likely to ask for help."
    ],
    faqs: [
      {
        "question": "Are these examples real student posts?",
        "answer": "No. The examples are invented to show how a small edit can change the replies a post invites."
      },
      {
        "question": "What should I do if a post names a classmate?",
        "answer": "Avoid repeating the name. Report the post if it targets someone or reveals private information."
      }
    ]
  },
  {
    slug: 'zero-clout-anxiety-disappearing-stories',
    title: 'What happens to a 24-hour story after the day ends?',
    metaTitle: '24-hour college stories and what disappears on Sparx',
    metaDescription: 'See how the Sparx feed works, what a 24-hour window means and which details to leave out before sharing a campus moment.',
    keywords: [
      "24 hours later",
      "Jodel",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-09-01',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Product',
    featuredImage: '/blog/covers/zero-clout-anxiety-disappearing-stories.png',
    excerpt: 'At 4:10 on Tuesday you post a photo of a cardboard robot. At 4:15 on Wednesday it has dropped out of the day’s feed. A friend still has a screenshot. Both things can be true.',
    content: [
      "### What the clock means on Sparx",
      "OthrHalff calls its short campus posts Glimpses. The Sparx feed looks back over the previous 24 hours. That is a rolling window, so a late-night post can still appear the following morning.",
      "A feed window tells you when an item is eligible to appear there. It does not establish when every stored copy is deleted. Someone who sees the post can also capture it independently.",
      "### Tell a tiny story in one frame",
      "The cardboard robot has a wheel made from a bottle cap. Show the wheel. A caption like **“Third attempt. It finally turns left.”** gives people a reason to ask about the first two.",
      "If the project belongs to a team, agree on what can be shown before posting. A competition entry might need to stay private until judging.",
      "### Look at the edges before you share",
      "Check for student cards on lanyards, names on attendance sheets and open chats on a laptop. Ask before including a friend. If they hesitate, use the close-up of the wheel.",
      "### Give lasting information a permanent home",
      "A Glimpse can show the room filling up before a workshop. Put registration deadlines and schedule changes in a department announcement or another place people can find next week."
    ],
    faqs: [
      {
        "question": "Does the feed reset at midnight?",
        "answer": "Sparx uses a rolling 24-hour window. The age of each post matters."
      },
      {
        "question": "Should I post a timetable as a story?",
        "answer": "Use a story as a reminder. Link classmates to the official timetable for the version they can check later."
      }
    ]
  },
  {
    slug: 'how-to-make-friends-in-college-without-feeling-awkward',
    title: 'How to make friends in college after groups have formed',
    metaTitle: 'How to make friends in college when groups already exist',
    metaDescription: 'Joining college late or switching sections? Try a first conversation, a second meeting and a low-pressure way to join an existing group.',
    keywords: [
      "A seat at the table",
      "Bumble",
      "Discord",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-09-02',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Guides',
    featuredImage: '/blog/covers/how-to-make-friends-in-college-without-feeling-awkward.png',
    excerpt: 'You walk into the canteen. Every table looks like it has a seating plan. The easiest opening might be tomorrow morning, when one person from that table is waiting outside your lab.',
    content: [
      "### Start before everyone sits down",
      "The minutes before class have a built-in ending. Ask about something in front of you. “Did you try the practice set?” is enough. If the answer is short, let the conversation end.",
      "A week later you can ask how the test went. Remembering the first exchange gives the second one a head start.",
      "### Ask to join an activity",
      "“Can I join your group?” can feel like asking someone to decide an entire friendship on the spot. **“Do you need a fourth for doubles on Thursday?”** has a much easier answer.",
      "If the team is full, ask when they next play a casual game. Give them space to suggest another time.",
      "### Bring something back",
      "A classmate recommends a cheap print shop. The next time you see them, say whether it worked. A friend sends a playlist. Tell them which track you played twice. Small follow-ups show that you listened.",
      "### Find one place with a repeat schedule",
      "Choose a place you would still visit alone, such as a film screening, a volunteering shift or a public practice session. Go twice before deciding whether you fit.",
      "If your day is split across campuses or long bus rides, put your available window in your OthrHalff bio. Someone else may have exactly the same awkward hour to fill."
    ],
    faqs: [
      {
        "question": "Is second year too late to make friends?",
        "answer": "No. New electives, teams and projects create new chances to meet people. Pick one regular activity that fits your timetable."
      },
      {
        "question": "How do I follow up without sounding pushy?",
        "answer": "Offer one specific plan and leave the decision with them. If they do not reply, give them space."
      }
    ]
  },
  {
    slug: 'student-connections-in-2026-reinvented',
    title: 'How to meet students outside your department',
    metaTitle: 'College networking across branches and batches',
    metaDescription: 'Build a small cross-department project with a message a stranger can answer, a fair split of work and a useful way to stay in touch.',
    keywords: [
      "Beyond your branch",
      "Discord",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-09-01',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Campus Culture',
    featuredImage: '/blog/covers/student-connections-in-2026-reinvented.png',
    excerpt: 'An engineering student has a working bus tracker. A design student can tell why nobody reads the map. Neither knows the other exists. A good campus introduction starts with the problem they could solve together.',
    content: [
      "### Write the smallest possible brief",
      "“I built a route map for the fest. Could someone who has never seen it tell me where they think the shuttle stops? Ten minutes on Wednesday. I’ll share the revised version afterwards.”",
      "This tells a stranger what you need, how long it takes and what they get back. It also lets a first-year student contribute without claiming expertise.",
      "### Choose a place where the right people look",
      "Ask a society coordinator whether they share open calls. Use a campus discussion for a broad invitation. If you use OthrHalff profiles, mention the project and the part you are still working out.",
      "Once people volunteer, move decisions into a shared document or a dedicated Discord channel. Keep the public invitation up to date so people know when the task is filled.",
      "### Agree on credit before anyone opens a laptop",
      "A ten-minute test is different from designing the final map. If the job grows, pause and agree on scope, deadlines, credit and payment where appropriate. Let a volunteer decline additional work.",
      "### Close the loop with a result",
      "Send a before-and-after image to the people who tested the map. Ask permission before naming them publicly. A month later, “the shuttle sign is up” is a better reason to reconnect than a generic networking message."
    ],
    faqs: [
      {
        "question": "How do I approach a senior I have never met?",
        "answer": "Mention a specific project of theirs and ask one question you could not answer from the public material."
      },
      {
        "question": "Should I start a new server for a small project?",
        "answer": "For a single task a shared document may be enough. A server becomes useful when several teams need ongoing channels."
      }
    ]
  },
  {
    slug: 'gen-z-wants-2026-beyond-algorithm',
    title: 'How to write a college bio someone can actually reply to',
    metaTitle: 'College profile bio examples for friends and study partners',
    metaDescription: 'Turn three generic profile lines into invitations. See sample bios for a commuter, a music fan and a student looking for a project partner.',
    keywords: [
      "Your first line",
      "Hinge",
      "Tinder",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-09-01',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Campus Culture',
    featuredImage: '/blog/covers/gen-z-wants-2026-beyond-algorithm.png',
    excerpt: '“Music, travel, food.” That might be completely accurate. It also leaves a stranger with about a million possible first questions. Give them one place to start.',
    content: [
      "### Trade a category for a small detail",
      "**Before:** “Music lover.”",
      "**After:** “I make playlists for the bus ride home. Which song gets you through the last ten minutes?”",
      "The second version tells someone when you listen and what you would like them to contribute. It gives a shy person the option to reply with a single song.",
      "### Put a real constraint in the invitation",
      "**Before:** “Looking to meet new people.”",
      "**After:** “Day scholar with a gap after lunch. Looking for a chess opponent who won’t mind explaining the opening.”",
      "A time of day is useful. Your exact bus stop, daily route and hostel room can stay private.",
      "### Name the unfinished bit",
      "**Before:** “Into coding and startups.”",
      "**After:** “My plant-watering sensor thinks every day is monsoon season. Anyone good at calibration?”",
      "Showing a work in progress makes it easier for someone to share a mistake of their own.",
      "### Try reading your profile as a stranger",
      "Cover your photo and read the first line. Can you think of a reply in ten seconds? Add the detail that makes that possible. On OthrHalff, use Edit Profile to put that line beside your interests and the kind of connection you want."
    ],
    faqs: [
      {
        "question": "How long should a student bio be?",
        "answer": "Start with one specific detail and one invitation. Add another line only if it helps someone decide how to respond."
      },
      {
        "question": "Do I have to be funny?",
        "answer": "No. A straightforward question about a shared subject or activity works just as well."
      }
    ]
  },
  {
    slug: 'sparx-fm-the-rise-of-24-7-campus-radio',
    title: 'How to run a listening night on Sparx FM',
    metaTitle: 'Sparx FM campus radio and song requests on OthrHalff',
    metaDescription: 'Plan a shared listening night with a three-song theme, a request queue and prompts for classmates who would rather listen than speak.',
    keywords: [
      "Campus radio",
      "Discord",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-09-03',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Product',
    featuredImage: '/blog/covers/sparx-fm-the-rise-of-24-7-campus-radio.png',
    excerpt: 'Pick a song that sounds like the last bus leaving campus. Now ask three friends to do the same. You have the start of a radio night before anyone has had to introduce themselves.',
    content: [
      "### Pick a theme people can hear differently",
      "“Favourite songs” gives everyone too much choice. Try “the track I played walking into my first lecture” or “a song my roommate taught me”. A narrow prompt can produce a surprisingly wide set of answers.",
      "### Join the same room",
      "Open Sparx FM on OthrHalff and agree on a listening time. Check what is playing and what is already in the queue. Start audio on your device if your browser is waiting for a tap.",
      "Use the request panel to search for a track. A request joins a shared process, so leave time for songs already waiting. Check the current request limit before promising friends a whole playlist.",
      "### Let the chat carry the story",
      "Ask each person for one sentence about their pick. “This was playing when our prototype finally moved” gives listeners something more interesting to respond to than a rating out of ten.",
      "Some people will want to stay quiet. Leave them room to listen without requiring an introduction or a dedication.",
      "### Give the night an ending",
      "When the last request plays, ask which song people are taking home. Pick one listener to choose next week’s prompt. A recurring half hour is easier to keep going than an elaborate launch party."
    ],
    faqs: [
      {
        "question": "Can I request a track immediately?",
        "answer": "Use the request panel when it is available. The queue and your remaining requests affect when a song can play."
      },
      {
        "question": "What if my friend hears music and I hear silence?",
        "answer": "Check the play control, the browser tab and the active audio output. Confirm you joined the same room."
      }
    ]
  },
  {
    slug: 'chhattisgarh-college-guide-nit-raipur-amity-iit-bhilai',
    title: 'Your first weekend at college in Raipur or Bhilai',
    metaTitle: 'NIT Raipur, Amity Raipur and IIT Bhilai student life guide',
    metaDescription: 'Find a photography club, compare society commitments and plan the journey home. A student guide to NIT Raipur, Amity Raipur and IIT Bhilai.',
    keywords: [
      "Raipur to Bhilai",
      "Discord",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Campus Culture',
    featuredImage: '/blog/covers/chhattisgarh-college-guide-nit-raipur-amity-iit-bhilai.png',
    excerpt: 'Three students get the same invitation to an evening rehearsal. One lives in a hostel, one needs a bus and one is still figuring out which gate to use. Ask about the journey home before saying yes.',
    content: [
      "### NIT Raipur — start with a photograph",
      "Take a look at the Click Club archive. Pick an event you would have liked to cover and ask how newcomers can help at the next one. You can learn a lot by asking how the team chooses photos, even if all you have is a phone.",
      "A useful first message is **“Do you have a practice walk or an editing session open to beginners?”** Check the current club notice for a date.",
      "### Amity Raipur — compare the time commitment",
      "Use the university’s club list to shortlist two activities. Ask each team whether rehearsals happen during college hours, after lectures or on weekends. An activity you can attend regularly is easier to enjoy than one that leaves you chasing transport every week.",
      "### IIT Bhilai — ask about a trial visit",
      "Look for current student affairs or club notices. Ask whether you can watch one practice before signing up. If you are interested in organising events, ask who handles registration and equipment as well as who performs.",
      "### Crossing campuses for a fest",
      "Before travelling between Raipur, Naya Raipur and Bhilai, confirm the exact campus, visitor rules and return options with the organisers. A poster shared in a group chat can outlive a venue change. Check the latest official notice before paying or leaving home."
    ],
    faqs: [
      {
        "question": "Can students from another college attend a fest?",
        "answer": "That depends on the event. Ask the organiser about outside registrations, ID requirements and entry deadlines."
      },
      {
        "question": "Where can I ask a question before arriving?",
        "answer": "Use a public campus page to find student discussions. Confirm administrative details with the institution."
      }
    ]
  },
  {
    slug: 'safe-omegle-alternative-for-college-students-india',
    title: 'Looking for an Omegle alternative in India? Start with the kind of chat',
    metaTitle: 'Omegle alternatives for college students in India',
    metaDescription: 'Compare text, campus boards and random video after Omegle. Check who can reach you, when the camera starts and how to leave a chat.',
    keywords: [
      "After Omegle",
      "Omegle",
      "OmeTV",
      "Azar",
      "Monkey",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-31',
    readTime: '2 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Guides',
    featuredImage: '/blog/covers/safe-omegle-alternative-for-college-students-india.png',
    excerpt: 'The original Omegle closed in November 2023. Searching its name now can lead to services run by different people. Decide what you miss about the old experience before granting a new site access to your camera.',
    content: [
      "### Choosing between a public board, a private chat and a video call",
      "If you want several answers to a question, start with othrhalff.in/tea. For a one-to-one conversation, see othrhalff.in/vs/omegle and check when you can reconnect with the same person. For a video call, check what is in frame before you join.",
      "### If you miss talking to someone unexpected",
      "Try a question with a wide audience. “What does everyone in your college eat after the last exam?” works across campuses. On OthrHalff, Global opens the conversation beyond your own college.",
      "For a question about the location of tomorrow’s lab, choose Campus instead. Check course information against the department notice.",
      "### If you want a live video conversation",
      "Compare how a service pairs people, where the exit button sits and whether you can report a user after disconnecting. Open its help page before the call. You should be comfortable leaving even if the other person wants to keep talking.",
      "A college label or account sign-in cannot guarantee somebody’s identity. A camera can show a student card, a roommate or a building name before you say a word. Check the frame first.",
      "### If you want to stay in touch",
      "A recurring study call needs a way to reconnect. Start with a message about the topic and agree on a time in the app. Keep your phone number, documents and private photos out of the introduction.",
      "### When something feels wrong",
      "End the conversation. Use the service’s block and report options where available. If someone threatens you, seek help from a trusted person or the relevant local authorities. You do not owe a stranger another call."
    ],
    faqs: [
      {
        "question": "Is a website with Omegle in its name the original service?",
        "answer": "The original closed in 2023. Check the operator and terms of any site you visit."
      },
      {
        "question": "Is OthrHalff anonymous everywhere?",
        "answer": "No. Confessions can use anonymous display, while profile cards show details you provide. Review what you share in each space."
      }
    ]
  },
  {
    slug: 'anonymous-college-confessions-india-guide',
    title: 'How to use a college confession page in India',
    metaTitle: 'College Confessions in India – How to Post Anonymously',
    metaDescription: 'Choose a campus or global audience, edit identifying details and decide when to report a post. Includes a before-and-after example.',
    keywords: [
      "Before you post",
      "Yik Yak",
      "Fizz",
      "Whisper",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Campus Culture',
    featuredImage: '/blog/covers/anonymous-college-confessions-india-guide.png',
    excerpt: 'You want advice about changing branches. Naming the only student who transferred last month might make your question easier to explain. It might also tell the entire college whose story you are sharing.',
    content: [
      "### Pick the audience first",
      "A question about your college’s timetable belongs on a campus board. A question about telling family you want to switch subjects may benefit from a wider audience. OthrHalff offers Campus and Global views for different conversations.",
      "### Run a recognition check",
      "Read your draft as somebody in the same batch. A club role, a room number and an exact date might identify someone even when you removed their name.",
      "**First draft:** “The only second-year singer from our hostel switched branches after the September show. How did she do it?”",
      "**Public version:** “Has anyone changed branches after first year? Which office explained the process?” Confirm the actual policy with your college.",
      "### Understand what anonymous means",
      "A hidden display name says what other readers see. It does not guarantee that a service has no account records or that a story cannot be copied. Avoid posting marksheets, private chats or numbers.",
      "### If you become the subject of a post",
      "Use the report control and include the link or post identifier if available. Ask friends to avoid reposting it, including in your defence. For a serious complaint, contact the appropriate college support office through a private channel."
    ],
    faqs: [
      {
        "question": "Can I post a missed connection?",
        "answer": "Describe your own experience in general terms. Leave out names, photos, precise schedules and requests for someone’s contact details."
      },
      {
        "question": "Where can I read campus posts?",
        "answer": "Open the Tea directory to browse college pages or visit Confessions to explore the feed."
      }
    ]
  },
  {
    slug: 'yik-yak-and-fizz-alternatives-for-college-students',
    title: 'Yik Yak and Fizz alternatives for students in India',
    metaTitle: 'Yik Yak and Fizz alternatives in India for college students',
    metaDescription: 'Have an Indian college email? Compare Yik Yak eligibility, Fizz communities, Jodel, Discord and OthrHalff before choosing a campus app.',
    keywords: [
      "Yik Yak or Fizz?",
      "Yik Yak",
      "Fizz",
      "Jodel",
      "Discord",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Campus Culture',
    featuredImage: '/blog/covers/yik-yak-and-fizz-alternatives-for-college-students.png',
    excerpt: 'A college app is only useful if you can join the right conversation. Start with your email domain, then check whether people at your college actually reply.',
    content: [
      "### Can you join Yik Yak with an Indian college email?",
      "Yik Yak’s FAQ requires a verified **.edu** address for a college community. An address ending in **.ac.in** is different. Yik Yak also describes interest communities for US residents. Check current eligibility before spending time on setup.",
      "OthrHalff supports Google and email magic links. Choose your college when setting up a profile. Selecting a school is separate from proving enrolment.",
      "### What if you wanted Fizz for the marketplace?",
      "Fizz includes community discussion and a marketplace. Check whether the community you want is available and whether it has recent listings. If your goal is a second-hand lab coat, an active local resale group may solve the problem faster.",
      "For finding a lab partner, try a profile with your subject and preferred time. OthrHalff offers study preferences and campus discovery. It has no dedicated marketplace.",
      "### Which alternative fits the question?",
      "**“Who knows a print shop near here?”** A location-based community such as Jodel can reach neighbours as well as students.",
      "**“Where are the coding club notes?”** A Discord server with a resources channel is a good fit when you already know the society.",
      "**“Who else has a free period after lab?”** A campus board or an OthrHalff profile gives you a way to ask beyond your existing groups.",
      "### Check the last five posts",
      "Look for recent dates, specific answers and respectful replies. A directory listing confirms a page exists. It cannot tell you whether anyone will answer tonight."
    ],
    faqs: [
      {
        "question": "Can I use OthrHalff without a .edu account?",
        "answer": "Yes. Use Google or a magic link sent to your email. Choose your actual college during setup."
      },
      {
        "question": "Is Fizz the same as Yik Yak?",
        "answer": "They are separate products. Compare the communities you can join, the kinds of posts available and whether you need a marketplace."
      }
    ]
  },
  {
    slug: 'best-apps-to-make-friends-in-college-india',
    title: 'Which app should you use to make friends in college in India?',
    metaTitle: 'Apps to Make Friends in College in India',
    metaDescription: 'Choose an app for a study partner, campus event or regular group chat. Compare OthrHalff, Discord and dating apps with a simple one-week test.',
    keywords: [
      "Find your people",
      "Discord",
      "Tinder",
      "Hinge",
      "Bumble",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Guides',
    featuredImage: '/blog/covers/best-apps-to-make-friends-in-college-india.png',
    excerpt: 'Start with a plan small enough to happen in the next seven days. Finding a doubles partner for Friday is a much easier goal to test than finding your people.',
    content: [
      "### For someone who shares a free period",
      "Try OthrHalff if you want to browse student profiles by college. Choose a friendship preference, add two interests and write one line about when you are free. Check whether other students from your college are active.",
      "A commuter might write **“I have an hour after maths on Tuesdays. Anyone up for chess?”** Keep your regular route and exact address private.",
      "### For a group you want to see every week",
      "Find an active college society and ask whether it has a Discord server. Look for the next meeting and whether newcomers get replies. A thousand members will not help if the last announcement is from last semester.",
      "### For a date",
      "Tinder and Hinge are worth comparing when dating is what you want. Tinder offers a student discovery option at eligible schools. Hinge lets you respond to a specific prompt. Be clear about whether you want a date or a group activity.",
      "### Give your choice a week",
      "After seven days, count conversations you would be happy to continue. Did someone ask a question back? Did you learn about a real event? Did you feel comfortable saying no?",
      "If you decide to meet, choose a public place and tell someone you trust about your plan. You can leave at any point."
    ],
    faqs: [
      {
        "question": "Which app works if my campus is quiet?",
        "answer": "Try Global for shared interests or a club with scheduled meetings. For local plans, check your department’s student groups."
      },
      {
        "question": "Can a day scholar make friends without evening events?",
        "answer": "Suggest short daytime plans between classes. Mention your availability early so people can make a realistic invitation."
      }
    ]
  },
  {
    slug: 'random-video-chat-alternatives-ometv-azar-monkey-safety',
    title: 'OmeTV, Azar or Monkey? What to check before opening your camera',
    metaTitle: 'OmeTV Alternatives – Azar, Monkey or Campus Chat?',
    metaDescription: 'Compare OmeTV, Azar and Monkey for solo calls, group video and filters. See when a text conversation with another student might fit better.',
    keywords: [
      "Before the call",
      "OmeTV",
      "Azar",
      "Monkey",
      "Omegle",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-31',
    readTime: '2 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Guides',
    featuredImage: '/blog/covers/random-video-chat-alternatives-ometv-azar-monkey-safety.png',
    excerpt: 'You are ready to join a call. Your roommate is changing behind you and your college ID is hanging from the cupboard. The most important setting right now is where the camera points.',
    content: [
      "### Which OmeTV alternative fits your plans?",
      "If a friend wants to join the call, start with the section on Monkey Squad. If you want a particular region, check the Azar filter price first. If you want someone to revise with next week, try a text invitation that names your course and the topic you want to cover.",
      "### OmeTV — decide whether to sign in",
      "OmeTV describes profiles and friends as benefits of signing in. Before you connect, check which details become visible and how to remove a contact. If the only thing you need is a quick conversation, decide what you are comfortable sharing first.",
      "### Azar — check the filter cost",
      "Azar describes some gender and region options as paid choices using Gems. Look at the actual cost in your account before relying on a filter. A region preference cannot establish where a stranger lives or studies.",
      "### Monkey — agree on a shared camera",
      "Monkey offers Squad video with a friend. Decide who can appear on screen, agree on a signal to end the call and avoid introducing a roommate who has not agreed to take part.",
      "### Before any random video chat",
      "Check the preview for names, documents and reflections. Find the leave, block and report controls. Assume another person could record what they see. Leave if someone pressures you to move to another app, share private images or send money.",
      "For a course-specific conversation, see othrhalff.in/blog/how-to-find-study-partners-in-college. It includes three messages you can adapt before deciding whether to call."
    ],
    faqs: [
      {
        "question": "Which random video app guarantees a safe call?",
        "answer": "None can guarantee another person’s behaviour. Know how to exit and report, and only share what you are comfortable making visible."
      },
      {
        "question": "Can I meet other students without a camera?",
        "answer": "Yes. You can read campus posts or message a match without starting a video call."
      }
    ]
  },
  {
    slug: 'how-to-survive-freshers-week-and-find-your-circle',
    title: 'Freshers’ week without the pressure to meet everyone',
    metaTitle: 'Freshers’ week checklist for your first five days at college',
    metaDescription: 'A five-day plan for new students, including campus shortcuts, club trials and a first invitation you can send before the weekend.',
    keywords: [
      "Freshers’ week",
      "Discord",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Guides',
    featuredImage: '/blog/covers/how-to-survive-freshers-week-and-find-your-circle.png',
    excerpt: 'By Wednesday you may have joined eleven groups, forgotten ten names and missed the one message about tomorrow’s room change. Give yourself one useful task per day.',
    content: [
      "### Monday — find the places you will use twice",
      "Walk from your first classroom to the library, the canteen and your departure point. Save the official timetable. If another student looks equally lost, ask whether they are going the same way.",
      "### Tuesday — learn one name properly",
      "Ask the person beside you how they pronounce their name. Introduce yourself again after the lecture if you need to. “I missed your name in the noise yesterday” is an honest opening.",
      "### Wednesday — visit one club",
      "Ask a member what a normal meeting looks like. A festival performance tells you very little about how many evenings the rehearsals take. Check whether beginners can attend a trial.",
      "### Thursday — make a plan with an ending",
      "**“I’m going for tea after the induction session. I have twenty minutes before my bus. Want to join?”** A short invitation is easier to accept when everyone is still figuring out their schedule.",
      "### Friday — choose what to repeat",
      "Keep one activity you enjoyed and one person you would like to see again. Mute groups that add noise and save the channels your department uses for official notices.",
      "If you missed orientation, ask the class representative for the most important link and start with Monday’s walk whenever you arrive."
    ],
    faqs: [
      {
        "question": "What should I bring on the first day?",
        "answer": "Check your institution’s joining instructions. Keep the room list, required documents, water and a route home handy."
      },
      {
        "question": "What if I do not make a friend in the first week?",
        "answer": "Give yourself another opportunity to meet the same people. Returning to one regular activity is a manageable place to start."
      }
    ]
  },
  {
    slug: 'dealing-with-hostel-loneliness-and-exam-burnout',
    title: 'Feeling lonely in a hostel during exams? A plan for tonight',
    metaTitle: 'Hostel loneliness and exam stress in college',
    metaDescription: 'Small ways to ask for company, make revision manageable and find support when exam season feels isolating in a college hostel.',
    keywords: [
      "A quieter evening",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Mental Health',
    featuredImage: '/blog/covers/dealing-with-hostel-loneliness-and-exam-burnout.png',
    excerpt: 'You can hear people laughing two rooms away. Your book has been open for an hour and you have read the same paragraph four times. Start with one decision you can make tonight.',
    content: [
      "### Ask for a specific kind of company",
      "Try sending **“I’m having a rough evening. Could we sit together at dinner?”** If you want quiet, say so. A friend can sit beside you in the study room without needing to solve what is going on.",
      "If the first person is busy, consider a roommate, a trusted senior, a family member or a hostel staff member you feel comfortable approaching.",
      "### Make the next study task smaller",
      "Choose one practice question. Write what you know and circle the first part you cannot explain. Take a break and bring that question to a tutor or classmate tomorrow. Set a time to stop for the evening and leave room for sleep.",
      "### Find support beyond the group chat",
      "If loneliness or stress is affecting everyday life or you are struggling to cope, contact a campus counsellor or qualified health professional. Ask the student welfare office how to book an appointment and what support is available during exams.",
      "If you feel unable to stay safe, contact local emergency services immediately and tell someone nearby who can stay with you.",
      "### If a friend sends you this article",
      "Ask whether they would like company, practical help or someone to listen. Offer something you can actually do, such as walking with them to the student support office."
    ],
    faqs: [
      {
        "question": "How can I ask for help without explaining everything in a group?",
        "answer": "Contact one trusted person privately. You can start with “I’m finding this week difficult and could use some company.”"
      },
      {
        "question": "Where can I find professional support on campus?",
        "answer": "Check your institution’s student welfare or counselling service. A trusted staff member can help you find the right contact."
      }
    ]
  },
  {
    slug: 'jodel-whisper-anonymous-campus-boards-compared',
    title: 'Jodel, Whisper and campus boards through one lost-key story',
    metaTitle: 'Jodel vs Whisper and anonymous campus boards',
    metaDescription: 'See how local, interest-based and campus communities reach different people. Learn what happened to Whisper and where to post a college question.',
    keywords: [
      "The lost key",
      "Jodel",
      "Whisper",
      "Yik Yak",
      "campus life",
      "college students"
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Campus Culture',
    featuredImage: '/blog/covers/jodel-whisper-anonymous-campus-boards-compared.png',
    excerpt: 'Somebody finds a key beside a bus stop. They want to reach the owner without giving a stranger enough information to claim it. Which audience should see the post?',
    content: [
      "### Jodel reaches the neighbourhood",
      "Jodel organises conversation around a local area. A nearby shopkeeper, commuter or student could recognise the stop. For a lost item, the location can be more useful than the university name.",
      "Hand the key to an appropriate lost-property desk. Mention where someone can enquire and leave a distinctive detail for the owner to describe privately.",
      "### Whisper is a historical comparison",
      "The original Whisper app offered anonymous posts, private messaging and interest groups. Australia’s eSafety Commissioner lists it as no longer operating as of January 2025. A similarly named download may have a different operator.",
      "A wide interest group could have been a place to tell the story of being locked out. It would have been a poor way to find the owner of one key at a specific stop.",
      "### A campus board reaches a different audience",
      "If the key was found after a college event, the campus board may reach someone who attended. A useful post reads **“A key found after the auditorium rehearsal has been handed to the front desk. Please describe it there.”**",
      "OthrHalff offers Campus and Global views. Choose the smaller audience that can actually help. Avoid posting a photo of the key, an ID card or a room number.",
      "### Close the thread",
      "Once the owner has collected the item, add a short update if you can. There is no need to publish who claimed it."
    ],
    faqs: [
      {
        "question": "Is the original Whisper app still running?",
        "answer": "The eSafety Commissioner records that Whisper stopped operating in January 2025. Check the provider of any similarly named service."
      },
      {
        "question": "Should I use Jodel or a college board?",
        "answer": "For a neighbourhood question, local reach matters. For something tied to a course or campus event, start with the college community."
      }
    ]
  },
  {
    slug: 'find-your-campus-personality-archetype-guide',
    title: 'How to find your campus personality archetype',
    metaTitle: 'Find your campus archetype with three everyday clues',
    metaDescription: 'Think back to your last free hour, a group assignment and a cancelled plan. These three moments can tell you which campus activities to try next.',
    keywords: [
      'find your personality archetype',
      'campus personality archetype',
      'student archetype quiz',
      'find your archetype',
      'college personality match'
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Personality',
    featuredImage: '/vibe-art/guide-1.png',
    excerpt: 'The person who ran the freshers’ open mic went home before the afterparty. Which version of them would you put on a personality quiz? Both count. A useful archetype should help you choose what to do next, even when your answers look contradictory.',
    content: [
      "### Look at the hour nobody scheduled",
      "Your lecture ends early. You have fifty minutes until the next one. Think of the last time that actually happened. Did you call someone, sit with the regulars at the canteen, or take the long route to the library alone?",
      "**Write down what you wanted a second hour of.** You might love a noisy table for twenty minutes and still prefer an afternoon with one friend. That distinction gives you a better plan for Saturday.",
      "### Remember the first thing you did on a team",
      "When the class project landed, did you sketch possibilities, ask to see last year’s submission, or work out when everyone could meet? Each move tells you something different about how you enter an unfamiliar group.",
      "Try a club where that first move is useful. Someone who likes collecting examples could join the photography society’s selection meeting. Someone who likes improvising could volunteer for the opening round of a debate.",
      "### Read your reaction to a cancelled plan",
      "If a friend cancels dinner, which part bothers you most? Missing the conversation, losing a plan you built the day around, or having to decide all over again? Ask for the thing you need next time. “Can we pick a backup day now?” is easy for a friend to answer.",
      "### Test your guess this week",
      "Take the 8-question quiz, open your result and pick one invitation from it. After the meetup, ask yourself whether you would go again. If a different description fits better, keep the invitation that worked."
    ],
    faqs: [
      {
        "question": "Can I see my archetype without signing in?",
        "answer": "Yes. You can take the quiz, read all sixteen results and send a result link without creating an account."
      },
      {
        "question": "What if two types sound like me?",
        "answer": "Compare the parts where they differ. Try one activity from each page and see which one you would repeat."
      }
    ]
  },
  {
    slug: 'personality-test-for-college-students-guide',
    title: 'What can an 8-question personality quiz tell you?',
    metaTitle: 'How to use a college personality quiz result',
    metaDescription: 'See how eight answers become a personality code, where a quick quiz can mislead you and how to turn your result into a useful conversation.',
    keywords: [
      'personality test for college students',
      'find your personality',
      'free personality quiz students',
      'how to find your personality type',
      'college archetype test'
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Personality',
    featuredImage: '/vibe-art/guide-2.png',
    excerpt: 'You took the quiz on Sunday and got ENFP. Your roommate tried answering for you and got INFP. Before either of you argues the case, look at the questions about social energy.',
    content: [
      "### How the result is calculated",
      "The first four questions each explore one preference. The next four scenarios each cover two. Each letter comes from three votes, with two or more deciding the result.",
      "For example, if your answers lean towards quiet time, possibilities, personal values and flexible plans, you get **INFP**. If you lean toward company instead of quiet time, you get **ENFP**.",
      "### Where a short quiz loses detail",
      "You might plan every train journey weeks ahead and choose what to do when you arrive. A single answer compresses both habits. Eight choices leave out your timetable, the people involved and whether you slept last night.",
      "Try answering for an ordinary week. If you need a long explanation for a choice, save it. That explanation may be the most interesting part of your result.",
      "### Compare answers with a friend",
      "Take turns finishing this sentence. “I chose that because last week…” Give a real example and invite the other person to describe theirs. It is a good way to find out why a flatmate wants a Sunday schedule or a lab partner likes to talk through a problem.",
      "### Know when to put the code away",
      "The OthrHalff quiz is an informal campus activity. Keep decisions about roommates, team selection or who you date grounded in what people actually do and what they tell you."
    ],
    faqs: [
      {
        "question": "Is this the official MBTI assessment?",
        "answer": "No. This is an independent 8-question game for college students. It uses familiar four-letter labels for reflection."
      },
      {
        "question": "Can I change an answer?",
        "answer": "Use Back during the quiz or start again from the result. You can also browse every type directly."
      }
    ]
  },
  {
    slug: 'mbti-personality-types-explained-for-students',
    title: 'All 16 personality types in one college festival',
    metaTitle: '16 MBTI personality types explained for college students',
    metaDescription: 'Learn what the four letters mean and meet all 16 types through one college festival, from the first idea to the final clean-up.',
    keywords: [
      '16 personality types college',
      'mbti types explained students',
      'personality types guide',
      'find your mbti type',
      'campus personality types'
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Personality',
    featuredImage: '/vibe-art/guide-3.png',
    excerpt: 'Imagine that your class has one week to put on a festival. The auditorium is booked, the budget is tiny and the headline act has just cancelled. Here are sixteen ways someone might help.',
    content: [
      "### How to read the four letters",
      "**E or I** describes a preference for engaging outwardly or reflecting inwardly. **S or N** points to concrete details or possibilities. **T or F** highlights logical criteria or personal values in a decision. **J or P** suggests a preference for settling plans or leaving options open.",
      "These examples are fictional. Anyone can take any role. Open a code to see a longer example of that student’s day.",
      "### Finding a story for the show",
      "**INFP** proposes a set of anonymous student letters about leaving home. **INFJ** sees a way to connect those letters into one story about the first semester.",
      "**ENFP** gets three societies excited about mixing poetry and music. **INTJ** works backwards from the closing song and spots the one rehearsal the plan depends on.",
      "### Making a decision under pressure",
      "**ENTP** asks whether the audience could choose the final act. **INTP** sketches a voting system and notices what happens if two acts tie.",
      "**ENTJ** sets a deadline for a decision and finds a backup host. **ENFJ** checks that the first-year performers have a say before the running order goes out.",
      "### Bringing the stage to life",
      "**ISFP** tries coloured sheets against the stage lights. **ISTP** traces a hum to a loose lead.",
      "**ESFP** turns the sound check into a singalong. **ESTP** spots an empty courtyard and tests whether a crowd could move there if the hall fills up.",
      "### Getting everyone home",
      "**ISFJ** remembers the volunteer who missed dinner. **ISTJ** checks borrowed equipment against the return list.",
      "**ESFJ** gathers the people who worked backstage for a photo. **ESTJ** splits the final jobs into shifts so the same three people are not left stacking every chair."
    ],
    faqs: [
      {
        "question": "Why does intuition use N?",
        "answer": "I already represents introversion in the first position. N is the letter used for intuition in the second position."
      },
      {
        "question": "Which personality type should lead a festival?",
        "answer": "Choose someone who can give people clear jobs, notice when a plan is slipping and ask for help. Several people can share those responsibilities."
      }
    ]
  },
  {
    slug: 'introvert-vs-extrovert-making-friends-in-college',
    title: 'Making friends in college at your own pace',
    metaTitle: 'College friendships for introverts, extroverts and ambiverts',
    metaDescription: 'Three ways to turn a brief campus meeting into a second conversation, with invitations for quiet days, busy days and the days in between.',
    keywords: [
      'introvert making friends in college',
      'introvert vs extrovert college',
      'ambivert college friendships',
      'how to find your tribe in college',
      'social energy campus'
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Personality',
    featuredImage: '/vibe-art/guide-4.png',
    excerpt: 'Meeting forty people in a week and having nobody to message on Friday is a very particular kind of awkward. Try making one second meeting easy.',
    content: [
      "### If you prefer one person at a time",
      "Start with a reason to see the same person twice. Sit beside someone familiar in a tutorial, ask how they approached the last question and give yourself a small follow-up.",
      "“I’m working on the next sheet in the library on Thursday. Want to compare the first two answers?” A time and a task take some of the pressure off both of you.",
      "### If a crowd gives you energy",
      "At a club social, listen for one detail you would like to hear more about. Maybe someone travelled across town for a film screening. Ask for the name of the cinema before you move on.",
      "The next day, send a specific invitation. “I found the film you mentioned. There’s a Saturday show at four. Are you going?” Give the person room to decline.",
      "### If it depends on the day",
      "Choose a plan with a natural ending. A twenty-minute tea break can become a longer walk if you both want it to. If you are tired, you already have a comfortable way to leave.",
      "If you commute, suggest something between lectures. “I’ve got half an hour before my bus” is useful information for someone who keeps inviting you to evening events.",
      "### When nobody follows up",
      "One unanswered message is enough reason to give someone space. If you enjoyed the activity itself, go back next week. Knowing where to sit and who runs the session gives you a head start even if you meet a different person."
    ],
    faqs: [
      {
        "question": "Can I make friends if I skip freshers’ parties?",
        "answer": "Yes. A weekly lab, rehearsal or lunch queue gives you repeated chances to say hello to the same people."
      },
      {
        "question": "What does ambivert mean here?",
        "answer": "It is a casual way to describe someone who enjoys both solo time and company, depending on the situation."
      }
    ]
  },
  {
    slug: 'infp-intj-enfp-infj-campus-compatibility-guide',
    title: 'INFP, INTJ, ENFP and INFJ friendships after class',
    metaTitle: 'INFP, INTJ, ENFP and INFJ friendships in college',
    metaDescription: 'Read a group chat four ways and learn how to turn a vague invitation into a plan that works for quieter and more outgoing friends.',
    keywords: [
      'infp and intj compatibility',
      'enfp and infj friendship',
      'intj enfp college',
      'infp campus friendships',
      'intuitive personality compatibility'
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Personality',
    featuredImage: '/vibe-art/guide-5.png',
    excerpt: '“We should do something after class.” Four friends like the message. Nobody shows up. Here is how the same sentence might land with four people who all wanted to go.',
    content: [
      "### INFP and INTJ read the invitation",
      "The **INFP** was hoping for time to finish a conversation about a short story. Once the group chat grew to twelve people, the conversation they wanted seemed unlikely.",
      "The **INTJ** checked the bus timetable, saw that nobody had chosen a place and went back to their assignment. A thumbs-up meant “interested if we decide soon.”",
      "Try sending the smallest workable plan. “I’m getting tea at the library gate at four. I have twenty minutes before my bus.” Now either friend can decide.",
      "### ENFP and INFJ take the next turn",
      "The **ENFP** had already imagined a walk, a snack stop and inviting the new students from theatre. They were waiting for someone else to be excited too.",
      "The **INFJ** was thinking about a classmate who had a rough presentation. They wanted to reach out privately before inviting that person into a group.",
      "A two-part invitation gives both ideas room. “Tea at four. A few of us might walk to rehearsal afterwards.” The quieter part stays small and the second part stays open.",
      "### When you are the one waiting",
      "If your friend often says “maybe”, ask what would help them decide. Offer a time, a headcount or a way to join later. Let them tell you which detail matters.",
      "### Try it in your own group chat",
      "Read the last plan that fell through. Was there a place, a time and a person who would go even if only one other friend replied? Supply whichever piece was missing."
    ],
    faqs: [
      {
        "question": "Can an INFP and INTJ become close friends?",
        "answer": "They can. A shared project or a regular walk gives each person a reason to show up and enough space to talk."
      },
      {
        "question": "How do I invite an INFJ or ENFP to a group event?",
        "answer": "Say who is coming, how long it lasts and whether they can bring a friend. Ask which part sounds fun to them."
      }
    ]
  },
  {
    slug: 'best-study-partner-by-personality-type',
    title: 'How to find a study partner before exam week',
    metaTitle: 'Find a study partner with a 30-minute trial session',
    metaDescription: 'Try a 30-minute study session before committing to a revision schedule. Use a sample invitation, a timed exercise and an easy follow-up.',
    keywords: [
      'best study partner personality type',
      'study buddy compatibility',
      'how to pick a study partner college',
      'study habits by personality',
      'mbti study partner'
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Personality',
    featuredImage: '/vibe-art/guide-6.png',
    excerpt: '“Want to study together?” can mean three hours of silent company to one person and a rapid-fire viva to another. Work out which session you are agreeing to before you book a table.',
    content: [
      "### Send an invitation someone can answer",
      "Choose one topic, a shared space and an end time. “I’m doing two probability questions in the library at three on Tuesday. Want to try them separately and compare methods at half past?”",
      "If you prefer talking through a concept, say that in the invitation. A student who needs silence may still be happy to meet you for the last ten minutes.",
      "### Run a thirty-minute trial",
      "**Minutes 0–5.** Pick one problem neither person has solved. Each of you writes down what you think the question is asking. Compare those notes before you start.",
      "**Minutes 5–20.** Work independently. Put a small mark beside the first step where you get stuck. If you finish early, find another method instead of calling out the answer.",
      "**Minutes 20–30.** Trade explanations. Start at the marked step and let the person who got stuck explain what makes sense now. Leave with one question to take to a tutor.",
      "### Adjust the format to the people",
      "An INTP who likes following an interesting detour and an ESTJ who wants to finish the sheet could keep a separate list of questions for later. Two people who like talking might need a timer even more.",
      "### Decide whether to meet again",
      "Can each of you now do something you could not do half an hour ago? Did you both get a turn? If the answers are yes, book one more session and swap who brings the problem."
    ],
    faqs: [
      {
        "question": "Should study partners have the same personality type?",
        "answer": "A shared topic, compatible schedules and a fair split of talking time are more useful things to check first."
      },
      {
        "question": "What if our exam dates are different?",
        "answer": "Use one session for the overlapping material and keep separate revision plans for the remaining topics."
      }
    ]
  },
  {
    slug: 'why-personality-matching-beats-random-swiping',
    title: 'Does personality matching help you make friends?',
    metaTitle: 'Personality matching vs swiping for campus friends',
    metaDescription: 'Compare two student profiles, turn a personality label into a better opening message and decide when a match is worth following up.',
    keywords: [
      'personality based matching',
      'personality matching vs swiping',
      'beyond swiping apps college',
      'meaningful campus connections',
      'find like minded students'
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Personality',
    featuredImage: '/vibe-art/guide-7.png',
    excerpt: 'One profile says “ENFP, always up for an adventure.” Another says “I take the 4:20 bus and spend the gap after lab looking for good chai.” Which one gives you an easier first message?',
    content: [
      "### What a type can add to a profile",
      "The first profile gives you a possible starting point. You might ask about the most interesting place the student has found near campus. But “adventure” could mean a mountain trek or trying the other canteen.",
      "The second profile gives you a time, a place and something to do together. If you want to use a four-letter code, add one detail like that beside it.",
      "### Turn a match into a question",
      "Suppose your result is ISFP and you are reading an ENFJ profile. You both like live music. Ask “What was the last set you stayed for right to the end?” Their answer gives you a real conversation even if neither of you remembers the two codes.",
      "**Try the same test on your own bio.** Can someone ask a question without having to invent a topic? Replace “into music” with a track you keep replaying or an open mic you want to visit.",
      "### Read a compatibility page with care",
      "Pick one suggested conversation starter and decide whether it sounds like something you would say. Skip the score if it makes you second-guess a conversation you already enjoy. The quiz has no way to know how someone treats you.",
      "### Know when to follow up",
      "After a few messages, look for an exchange. Did the other person ask something back, suggest a time or remember a detail? If you keep carrying the entire conversation, you can leave it there."
    ],
    faqs: [
      {
        "question": "Does the personality quiz change my feed?",
        "answer": "The quiz gives you a shareable result page. Add your interests in Edit Profile to help bring shared interests into your feed."
      },
      {
        "question": "Should I skip someone with a different type?",
        "answer": "Read what they enjoy doing and how they like to spend time. A difference can give you an interesting question to ask."
      }
    ]
  },
  {
    slug: 'entp-intp-entj-enfj-college-dynamics',
    title: 'ENTP, INTP, ENTJ and ENFJ in a group project',
    metaTitle: 'ENTP, INTP, ENTJ and ENFJ group project roles',
    metaDescription: 'A practical meeting plan for student teams that keep debating ideas, from collecting objections to agreeing who will finish the first draft.',
    keywords: [
      'entp intp compatibility',
      'entj enfj friendship',
      'entp college personality',
      'intp campus life',
      'group project personality types'
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Personality',
    featuredImage: '/vibe-art/guide-8.png',
    excerpt: 'Your group has forty minutes to settle on a project. One person has seven ideas, another has a spreadsheet and nobody has opened the assignment brief. Here is a meeting you could actually finish.',
    content: [
      "### Give ENTP and INTP a question worth debating",
      "Start with the brief on screen. For a campus transport project, ask “What would make it easier to catch the last bus?” Give everyone two minutes to write an answer before the first discussion.",
      "An **ENTP** might challenge the premise. What if students need a later bus instead of a better timetable? An **INTP** might ask whether you can tell a late bus from a missed one with the data available. Write down both questions.",
      "### Let ENTJ and ENFJ make the choice visible",
      "An **ENTJ** could draw three columns for time, permission and cost. A live tracking app sounds impressive until you find out who controls the data.",
      "An **ENFJ** might notice that the commuters have barely spoken. Give them the first turn on the shortlist. They might tell you that the real problem is a timetable nobody can read at the stop.",
      "### Make disagreement useful",
      "Ask each person to finish “I would change my mind if…” That turns an argument into a task. For example, ask three commuters to find the last departure on the current sign before deciding to redesign it.",
      "### Leave with a first draft",
      "Spend the last five minutes assigning one named owner and one reviewer to each task. Send the meeting notes while everyone is still there. Anyone who missed the discussion should be able to see the next deadline in the first line."
    ],
    faqs: [
      {
        "question": "How do we stop a debate from taking over the meeting?",
        "answer": "Set a decision time before opening the discussion. Keep a list of unresolved questions and give the most important one an owner."
      },
      {
        "question": "Does the ENTJ have to be team leader?",
        "answer": "No. Rotate the chair between meetings so each person gets to practise guiding a discussion."
      }
    ]
  },
  {
    slug: 'isfp-istp-esfp-estp-college-life-guide',
    title: 'ISFP, ISTP, ESFP and ESTP at your first college club',
    metaTitle: 'ISFP, ISTP, ESFP and ESTP college club ideas',
    metaDescription: 'Try a creative, technical, social or hands-on club role in one afternoon. Four small experiments help you decide where to spend your semester.',
    keywords: [
      'isfp college life',
      'istp personality students',
      'esfp estp campus',
      'explorer personality types college',
      'hands on learners university'
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Personality',
    featuredImage: '/vibe-art/guide-9.png',
    excerpt: 'At the society fair every table wants a semester of commitment. Ask for a single job at the next event instead. By the end of one afternoon you will know what the work feels like.',
    content: [
      "### ISFP — choose what people notice first",
      "Ask the art society if you can make two small signs for the next exhibition. Put one at the entrance and one near the work you love most. Watch where people stop and what they ask about.",
      "Did you enjoy making the signs, arranging the space or talking with the artists? Those are three different jobs you can ask for next time.",
      "### ISTP — take a shift at the repair table",
      "Find a senior who runs the robotics or photography club and ask to help check equipment before a session. Follow one piece of kit from the cupboard to the demonstration and back.",
      "If you liked working out where the setup went wrong, ask to shadow the next build. If you preferred explaining the fix, try a beginner workshop.",
      "### ESFP — host a five-minute opening",
      "Offer to introduce the first performer at an open mic. Ask how they pronounce their name and what they want the room to know. You can give the audience a warm welcome without preparing a full set.",
      "### ESTP — run a small live experiment",
      "At a sports club trial, help a captain organise a quick game for people who arrived alone. Try two ways of forming teams and ask the newcomers which felt easier to join.",
      "### Pick the second visit",
      "Choose the place where someone explained the job, let you try it and invited you back. A good welcome matters even when the task was exactly what you hoped for."
    ],
    faqs: [
      {
        "question": "Can a quiet student help at a performance club?",
        "answer": "Yes. Ask about rehearsal photography, props, stage management or helping a performer prepare before the show."
      },
      {
        "question": "How many clubs should I try in my first month?",
        "answer": "Start with two short visits that fit your timetable. Leave room for a repeat visit before taking on a regular shift."
      }
    ]
  },
  {
    slug: 'isfj-istj-esfj-estj-campus-friendships',
    title: 'ISFJ, ISTJ, ESFJ and ESTJ friendships beyond the group chat',
    metaTitle: 'ISFJ, ISTJ, ESFJ and ESTJ friendship habits',
    metaDescription: 'Share the work of planning birthdays, hostel dinners and weekend trips so the friend who organises everything gets to enjoy the plan too.',
    keywords: [
      'isfj college friendships',
      'istj campus personality',
      'esfj estj student life',
      'reliable friends personality type',
      'sentinel personality types college'
    ],
    publishedDate: '2026-12-20',
    modifiedDate: '2026-12-21',
    readTime: '2 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Personality',
    featuredImage: '/vibe-art/guide-10.png',
    excerpt: 'Everyone remembers the birthday dinner. One person remembers calling the restaurant twice, chasing six payments and checking the last bus. If that is usually you, try sharing the work before the next plan.',
    content: [
      "### ISFJ — let someone return the favour",
      "You remember that a friend hates surprise parties and another has an early train. It can feel easier to handle those details yourself. Try telling one other person what would help.",
      "“I’ll ask what sort of evening she wants. Could you check who needs to leave early?” Now two people know how to make the plan comfortable.",
      "### ISTJ — make a routine other people can run",
      "If you always book the badminton court, show the group how to do it. Send the booking link, the time slots and the cancellation rule in one message. Ask a different person to take next Thursday.",
      "### ESFJ — make room for a smaller plan",
      "Inviting everyone can turn a quick meal into a three-day poll. Set a time for the people already available and give everyone else an easy way to join later. “Four of us are eating at eight. Come by for dessert if practice runs late.”",
      "### ESTJ — hand over a whole decision",
      "Ask someone to choose the restaurant within an agreed budget. Let them make the call even if you would have picked a different place. Keep your own task small enough to finish before the evening starts.",
      "### A check for the rest of the group",
      "Look at the last three plans in your chat. If the same name appears at the start of all three, send the next invitation yourself. Include the detail that person usually has to chase."
    ],
    faqs: [
      {
        "question": "How do I stop being the default planner?",
        "answer": "Say what you can do this time and ask for a specific volunteer for the rest. Allow a smaller plan if nobody has time."
      },
      {
        "question": "How can I thank a friend who organises everything?",
        "answer": "Take responsibility for a complete task next time, including any follow-up messages. Then invite them to come along as a guest."
      }
    ]
  },
  {
    slug: 'signs-someone-likes-you-in-college-without-making-it-weird',
    title: '7 Real Signs Someone Likes You in College (Without Overthinking Every Text)',
    metaTitle: '7 Signs a Classmate Likes You in College',
    metaDescription: 'A classmate saves you a seat, keeps texting or suggests meeting after class. Read seven examples and try a low-pressure way to ask how they feel.',
    keywords: [
      'signs someone likes you in college',
      'does my classmate like me',
      'how to tell if a college crush likes you',
      'mixed signals in college',
      'college crush advice'
    ],
    publishedDate: '2026-12-21',
    modifiedDate: '2026-12-31',
    readTime: '5 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Campus Culture',
    featuredImage: '/halftone_connecting_hands.webp',
    excerpt: 'One borrowed pen or a polite smile in the corridor proves nothing. Look for repeated effort and give the other person room to tell you what they want.',
    content: [
      'Overanalyzing a single reaction emoji at 2 AM is practically a college rite of passage. When someone is friendly by nature, it is easy to mistake ordinary politeness for interest—or miss genuine warmth because it looks understated.',
      '### 1. They find small reasons to sit or walk near you',
      'Once is coincidence. Choosing the seat nearby in three separate lectures, or matching your walking pace toward the gate after lab, usually means they are comfortable around you and glad to stretch the conversation.',
      '### 2. They remember tiny details you mentioned in passing',
      'Anyone can ask how your day was. Someone who remembers your tough viva on Thursday morning, your go-to canteen order, or the show you mentioned last week is genuinely paying attention.',
      '### 3. Their replies keep the thread alive',
      'A dry “haha” ends a chat. Asking a light follow-up question, sending a meme that reminded them of an inside joke, or picking up a conversation the next afternoon shows real curiosity—even if they take a couple of hours to reply during classes.',
      '### 4. They suggest low-pressure time outside the classroom',
      'Moving a conversation from lecture notes to chai, a quick library break, or a campus event is the clearest green light. People rarely carve time out of a packed semester schedule for someone they do not enjoy.',
      '### 5. They notice your absence',
      'If you skip a morning class and they text to check whether you are okay—or offer notes without being asked—you are firmly on their radar.',
      '### 6. Body language stays open in group settings',
      'In a crowded circle, notice who laughs and glances your way first when something funny happens. It is a quiet reflex most people never notice they are doing.',
      '### 7. You stop feeling like you are carrying everything alone',
      'The simplest check is reciprocity. If you have started the last four conversations and suggested the last three plans, pause gently and see whether they step forward too. Real interest moves both ways.',
      '### What if it is just friendship?',
      'Each of these signs can also happen between friends. If you want a date, give the other person an easy way to say no. Try “I like spending time with you. Would you want to go on a date after exams?” Accept their answer and let class carry on as usual.',
      'If you have only spoken in class, try one of these othrhalff.in/blog/how-to-text-your-college-crush-first-message-ideas.'
    ],
    faqs: [
      {
        question: 'Is someone replying slowly a bad sign in college?',
        answer: 'Not automatically. Labs, assignments, and low phone battery create big gaps. Look at the quality of the reply and whether they ask questions back rather than counting minutes.'
      },
      {
        question: 'How do I test interest without making class awkward?',
        answer: 'Suggest one casual, easy-to-decline campus plan like grabbing coffee after a shared lecture. Keep your tone warm and relaxed whether they say yes or suggest another day.'
      },
      {
        question: 'What if I am getting constant mixed signals?',
        answer: 'Treat inconsistent effort as a gentle signal to step back and invest in people whose energy matches yours clearly.'
      }
    ]
  },
  {
    slug: 'how-to-text-your-college-crush-first-message-ideas',
    title: '20 first texts to send your college crush, from class to coffee',
    metaTitle: 'How to Text Your College Crush – 20 First Messages',
    metaDescription: 'Pick a first text for a classmate, a club friend or someone you met at a college fest. Get 20 examples and see how to follow up when they reply.',
    keywords: [
      'how to text your college crush',
      'first text to crush college',
      'conversation starters college',
      'what to text a classmate',
      'non cringe openers'
    ],
    publishedDate: '2026-12-21',
    modifiedDate: '2026-12-31',
    readTime: '3 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Guides',
    featuredImage: '/chat_thread_mockup.webp',
    excerpt: 'The best first text rarely sounds like a scripted pickup line. It sounds like something a normal, observant classmate would actually say on a Tuesday afternoon.',
    content: [
      'Pick a detail from the last conversation you had and ask one question. If you have never texted before, say who you are. Use these examples with someone who has shared their contact details with you. Swap in a detail you both remember.',
      '### After a lecture or lab',
      '**1.** “Did you get the same answer for question three? I got 12 and my calculator is losing my trust.”',
      '**2.** “You mentioned a podcast after class. Which episode would you start with?”',
      '**3.** “I liked your point about the ending. Did you think the narrator knew all along?”',
      '**4.** “Be honest. Did the demo make more sense from your side of the lab?”',
      '**5.** “That example you gave finally made it click for me. How did you come up with it?”',
      '### After meeting at a club or college fest',
      '**6.** “It’s Anya from the ticket desk. Did you ever get to see the band we spent all day setting up for?”',
      '**7.** “I found the song we were trying to name. Want the link?”',
      '**8.** “Your photo of the empty stage was my favourite. Did you shoot it on your phone?”',
      '**9.** “I’m still thinking about our debate at rehearsal. Would you change the last scene?”',
      '**10.** “You made my first club meeting a lot less awkward. Are you going again next week?”',
      '### When you already have a running joke',
      '**11.** “I tried your canteen chai order. I owe you an apology.”',
      '**12.** “The library cat has taken my seat again. Should I start booking two?”',
      '**13.** “I found a quieter study spot. The catch is that it closes in ten minutes.”',
      '**14.** “You were right about the shortcut. Do I have to admit that in the group chat too?”',
      '**15.** “Our team finally picked a name. Want to guess which terrible one won?”',
      '### When you want to meet again',
      '**16.** “I’m grabbing chai between labs at three. Want to join me for fifteen minutes?”',
      '**17.** “I’m doing two practice questions at the library tomorrow. Fancy comparing answers?”',
      '**18.** “You said you wanted to try the film club. Want to go together on Friday?”',
      '**19.** “I liked talking to you yesterday. Would you like to get coffee after class?”',
      '**20.** “I’d love to take you on a date. Would Saturday lunch work for you?”',
      '### What to say after the first reply',
      'If they reply “I’m going next week too”, try “Great, want to meet outside five minutes before it starts?” If they decline, “No worries, see you around” is enough. If they leave it unanswered, give them space.'
    ],
    faqs: [
      {
        question: 'Why do generic “hey” messages rarely get good replies?',
        answer: 'They give the other person zero context or curiosity to work with. Mentioning a shared class, campus spot, or fun question makes replying effortless.'
      },
      {
        question: 'Should I double-text if my crush leaves a message unread?',
        answer: 'Wait calmly—people miss texts during classes and exams. If you have a genuinely new reason to message days later, keep it light; otherwise let the ball stay in their court.'
      },
      {
        question: 'When is the right time to suggest meeting on campus?',
        answer: 'Right after a few back-and-forth messages that flow naturally. Pick a brief, public spot like a canteen, library cafe, or walk between lectures.'
      }
    ]
  },
  {
    slug: 'late-night-exam-prep-tips-for-hostel-students',
    title: 'Late-Night Exam Prep for Hostel Students: How to Survive Without Burning Out',
    metaTitle: 'Late-Night Exam Prep Tips for Hostel Students',
    metaDescription: 'Practical late-night study routines, snack ideas, quiet-hour habits, and realistic pacing tips for hostel students trying to clear exams without wrecking their sleep.',
    keywords: [
      'late night exam prep hostel',
      'hostel study tips',
      'how to study at night in hostel',
      'college exam survival guide',
      'stay awake studying healthy'
    ],
    publishedDate: '2026-12-21',
    modifiedDate: '2026-12-31',
    readTime: '5 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Guides',
    featuredImage: '/sparxfm-wall.webp',
    excerpt: 'Hostel corridors turn strangely focused around 1 AM. With a simple structure, you can get twice as much done in three calm hours as in an all-nighter powered by panic.',
    content: [
      'Every hostel knows the exact sound of exam week: kettles humming at midnight, someone asking for last year’s PDF, and three roommates debating whether a 45-minute nap counts as sleep. Pulling frantic all-nighters usually feels productive until your brain freezes on question one.',
      '### Pick a hard cutoff before you open the first PDF',
      'Decide when your night ends before you start—say 2 AM instead of “whenever I finish.” A real boundary keeps you working sharply on high-weightage topics instead of drifting across twenty browser tabs.',
      '### Run focused 50/10 sprints instead of marathons',
      'Study actively for 50 minutes (solving problems, summarizing a page from memory, or practicing past questions), then stand up for 10 minutes: stretch, drink water, step into the corridor away from screens.',
      '### Keep a quiet corner and a distraction pact',
      'If your room gets loud, agree on a simple silent window with roommates—even two uninterrupted hours beats five fragmented ones. For stubborn subjects, pick one focused study partner rather than a six-person group chat.',
      '### Eat and hydrate smarter after midnight',
      'Heavy fried snacks and endless energy drinks trigger a nasty crash two hours later. Stick to water, light snacks, fruit, nuts, or simple tea—and taper caffeine at least four hours before you plan to sleep.',
      '### Close the loop with active recall before sleeping',
      'Spend the last 15 minutes listing the five concepts you want to revisit in the morning. Close your laptop and leave time for sleep. Planning to revise with someone tomorrow? Read about othrhalff.in/blog/best-study-partner-by-personality-type.'
    ],
    faqs: [
      {
        question: 'Are all-nighters worth it before university exams?',
        answer: 'Usually not for problem-solving or long-answer papers. Sleep consolidates memory and sharpens recall; a focused 3-hour session plus real sleep beats a hazy all-nighter.'
      },
      {
        question: 'How do I stay focused in a noisy hostel?',
        answer: 'Set a clear silent block with roommates, use earplugs or gentle background audio, or shift to a quiet reading room or common space during peak hours.'
      },
      {
        question: 'What is the fastest way to revise a huge syllabus overnight?',
        answer: 'Prioritize previous-year questions, high-weightage units, and quick active-recall notes rather than re-reading entire textbooks word for word.'
      }
    ]
  },
  {
    slug: 'things-every-college-freshman-wishes-they-knew',
    title: '12 Things Every College Freshman Wishes They Knew in Semester One',
    metaTitle: '12 Things College Freshmen Wish They Knew',
    metaDescription: 'From hostel friendships and attendance traps to clubs, skills, and budgeting—12 honest lessons senior students wish they heard during their first semester.',
    keywords: [
      'things college freshmen wish they knew',
      'first year college advice India',
      'college freshman tips',
      'semester one survival guide',
      'advice for new college students'
    ],
    publishedDate: '2026-12-21',
    modifiedDate: '2026-12-21',
    readTime: '6 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Campus Culture',
    featuredImage: '/landing_hero-bg.webp',
    excerpt: 'Nobody hands you a manual for moving out, picking your circle, or surviving your first internal exams. Here are the honest shortcuts seniors usually learn the hard way.',
    content: [
      'The jump from school to college hits fast. Suddenly nobody checks your homework, everybody seems confident, and you are supposed to figure out friendships, finances, and career direction all at once.',
      '### 1. Your first-week friend group rarely has to be your forever group',
      'People bond out of proximity during orientation. Stay warm and open—your closest friends often show up in semester two through clubs, labs, or shared interests.',
      '### 2. Guard your attendance early',
      'Skipping lectures feels harmless in August and terrifying in November. Save your buffer for genuine emergencies and high-stress weeks.',
      '### 3. Join one club you actually enjoy, not five for your resume',
      'One active team where people know your name builds stronger friendships—and better stories—than five WhatsApp groups you mute.',
      '### 4. Ask seniors before choosing electives or buying textbooks',
      'A five-minute conversation with a second- or third-year student saves hundreds of rupees and weeks of frustration.',
      '### 5. Learn one practical skill outside your syllabus',
      'Writing, design, coding, speaking, editing, or organizing events—small real-world projects compound quietly across four years.',
      '### 6. Track basic monthly spending',
      'Small UPI payments for late-night snacks and rides add up shockingly fast. A simple weekly limit buys huge peace of mind.',
      '### 7. Call home before you need something',
      'A quick ten-minute call on an ordinary evening matters more than you realize during your first year away.',
      '### 8. Everyone else feels a little lost too',
      'Even the loud seniors and confident toppers remember doubting themselves in semester one. Start small, browse othrhalff.in/campus, and give yourself room to grow.'
    ],
    faqs: [
      {
        question: 'Is it normal to feel lonely during the first semester of college?',
        answer: 'Completely normal. Leaving familiar routines takes time to adjust to, and most lasting college friendships form gradually over repeated classes and clubs.'
      },
      {
        question: 'How many clubs should a freshman join?',
        answer: 'One or two that genuinely excite you is ideal. Showing up consistently matters far more than collecting titles.'
      },
      {
        question: 'Does CGPA matter in first year?',
        answer: 'Yes—building a solid GPA early is far easier than dragging it upward later, while still leaving plenty of evening time for skills and friendships.'
      }
    ]
  },
  {
    slug: 'best-free-apps-every-college-student-india-needs',
    title: 'Best Free Apps & Web Tools Every College Student in India Actually Uses',
    metaTitle: 'Best Free Apps for College Students in India',
    metaDescription: 'A clean, practical list of genuinely free apps and web tools for Indian college students—covering notes, focus, coding, expenses, reading, and campus community.',
    keywords: [
      'best free apps for college students India',
      'useful student apps',
      'college productivity apps free',
      'apps every university student needs',
      'student tools India'
    ],
    publishedDate: '2026-12-21',
    modifiedDate: '2026-12-21',
    readTime: '6 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Guides',
    featuredImage: '/blog/home-screen.webp',
    excerpt: 'You do not need twenty paid subscriptions to stay organized during college. A handful of clean, free tools cover almost everything from notes to late-night study breaks.',
    content: [
      'Every “must-have student apps” list seems packed with sponsored tools that lock basic features behind a monthly paywall. Here is a grounded shortlist of categories that stay genuinely useful on budget Android phones and laptops alike.',
      '### Notes & class organization',
      'Pick one clean place for PDFs, lecture notes, and assignment deadlines—Notion’s free personal plan, Google Drive folders by semester, or Obsidian if you prefer fast offline Markdown notes.',
      '### Active recall & exam prep',
      'Flashcards beat passive re-reading every time. Open-source Anki (free on desktop and web) or simple self-quizzing sheets help lock down formulas, anatomy terms, and definitions weeks before finals.',
      '### Focus & distraction blocking',
      'Built-in Digital Wellbeing timers on Android, Focus modes on iOS, or a dead-simple web Pomodoro timer prevent one “quick reel break” from eating two hours.',
      '### Shared expenses & hostel bills',
      'Splitting mess extras, cab rides, or birthday cakes gets messy quickly. Keep a shared ledger or simple group expense tracker so small dues never sour friendships.',
      '### Reading, PDFs & quick scanning',
      'Keep a lightweight document scanner and Google Drive backup ready for handwritten lab records and last-minute submissions so you never lose work when a phone resets.',
      '### Campus community & discovering peers',
      'From a browser, try othrhalff.in/campus, othrhalff.in/tea or othrhalff.in/vibe. You can explore all three without installing an app.'
    ],
    faqs: [
      {
        question: 'Do Indian college students need paid productivity apps?',
        answer: 'No. Between Google Drive, Notion’s free tier, Obsidian, Anki desktop/web, and built-in phone focus timers, nearly every core workflow is free.'
      },
      {
        question: 'What is the best lightweight way to back up class notes?',
        answer: 'Create one Drive folder per semester with subfolders by subject and upload clean scans right after labs or lectures.'
      },
      {
        question: 'Why do web-first student apps help in Indian hostels?',
        answer: 'They work instantly across budget Android phones, older laptops, and shared devices without eating storage or forcing app-store updates.'
      }
    ]
  },
  {
    slug: 'why-gen-z-prefers-small-group-chats-over-social-media',
    title: 'Why Gen Z Is Quietly Leaving Public Feeds for Small Group Chats & Campus Spaces',
    metaTitle: 'Why Gen Z Prefers Small Group Chats Over Feeds',
    metaDescription: 'Public posting feels more performative than ever. Explore the shift toward cozy web spaces, small group chats, anonymous boards, and campus-sized communities.',
    keywords: [
      'gen z leaving social media',
      'cozy web small communities',
      'why gen z prefers group chats',
      'social media fatigue students',
      'micro communities college'
    ],
    publishedDate: '2026-12-21',
    modifiedDate: '2026-12-21',
    readTime: '5 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Campus Culture',
    featuredImage: '/blog/confessions.webp',
    excerpt: 'People are not talking less—they are just moving conversations somewhere smaller where every joke does not have to perform for an algorithm.',
    content: [
      'Scroll through any public social feed today and you barely see your actual friends anymore. Instead you get an endless stream of strangers, viral hooks, sponsored clips, and polished highlights engineered to keep your thumb moving.',
      '### The rise of the cozy, smaller room',
      'Across universities, energy has shifted toward private group chats, close-friends stories, niche clubs, and campus-sized forums. Smaller rooms carry lower stakes: you can ask a slightly awkward question, admit exam stress, or share a weird hobby without worrying about follower ratios.',
      '### Context beats virality',
      'A post with 400,000 views from strangers rarely hits as hard as a relatable observation understood by thirty people sitting in the same college building. Shared context turns passing remarks into real friendships.',
      '### Where anonymous boards fit in',
      'Not every honest thought belongs in a named family-and-classmates group chat. Moderated anonymous confession boards give students a pressure valve for humor, advice, and candid questions—without attaching permanent clout scores to every sentence.',
      '### Building digital spaces that feel calm again',
      'The next generation of student apps borrows from neighborhood cafes rather than stadiums: fast, calm pages, clear rules, honest empty states, and simple ways to go from reading to meeting a real peer. Explore othrhalff.in/campus or read our othrhalff.in/vs.'
    ],
    faqs: [
      {
        question: 'Are college students actually using public social media less?',
        answer: 'Many students still browse public feeds passively for entertainment, while moving real personal sharing into smaller group chats, close-friends stories, and campus-scoped communities.'
      },
      {
        question: 'What is “cozy web” in student culture?',
        answer: 'It describes smaller, human-scaled online spaces—group chats, forums, and local hubs—designed for real conversation rather than algorithmic reach.'
      },
      {
        question: 'How does Othrhalff reflect this shift?',
        answer: 'It organizes pages by specific university hubs, offers calm reading experiences, keeps anonymous confession boards free of public clout rankings, and links directly to informal personality guides.'
      }
    ]
  },
  {
    slug: 'how-to-find-a-gym-partner-or-workout-buddy-in-college',
    title: 'How to Find a Gym Partner or Workout Buddy in College (Even as a Beginner)',
    metaTitle: 'How to Find a Gym Partner in College',
    metaDescription: 'Going to the college gym alone feels intimidating at first. Learn how to find a dependable workout buddy, match schedules, and stay consistent all semester.',
    keywords: [
      'how to find a gym partner in college',
      'college workout buddy',
      'hostel gym beginner tips',
      'fitness friends university',
      'gym accountability partner'
    ],
    publishedDate: '2026-12-21',
    modifiedDate: '2026-12-21',
    readTime: '5 min read',
    author: {
      name: 'Othrhalff Editorial Team',
      role: 'Campus Community Lead',
      avatar: '/favicon.png'
    },
    category: 'Guides',
    featuredImage: '/blog/virtual-dates.webp',
    excerpt: 'The hardest rep of the entire semester is walking through the gym door on a rainy Tuesday. A reliable workout partner cuts that resistance in half.',
    content: [
      'Half of staying consistent with fitness in college is not finding the perfect workout split—it is knowing somebody else is waiting outside the hostel gate at 6:30 AM.',
      '### Match consistency before matching strength',
      'You do not need someone who lifts the exact same weight. You need someone who wants the same time slot, respects rest days, and actually shows up when they say they will.',
      '### Easy places to meet a workout buddy',
      'Ask briefly in your hostel corridor, campus sports club, or morning badminton/running group. Starting with a concrete time works far better than a vague “we should hit the gym sometime”—try “I’m doing a 45-minute beginner session at 6 PM Monday and Wednesday, want to join?”',
      '### Set simple gym-buddy rules early',
      'Agree on three quick details: how long sessions last (so nobody runs late to labs), whether you are alternating sets on the same machine or running separate routines together, and how to handle exam weeks when schedules slip.',
      '### Why fitness makes a great friendship foundation',
      'Walking to and from the gym removes awkward eye-contact pressure and builds trust naturally—plus it gives both of you an easy routine away from screens. Looking for more campus connection ideas? Check othrhalff.in/campus or try othrhalff.in/vibe.'
    ],
    faqs: [
      {
        question: 'Is it okay to ask for a gym partner if I am a total beginner?',
        answer: 'Yes—plenty of students are starting from scratch too. Being upfront about your beginner pace helps you find someone supportive and relaxed.'
      },
      {
        question: 'Morning or evening workouts for college students?',
        answer: 'Whichever slot you can repeat four times a week consistently. Morning sessions avoid peak crowds; evening sessions help decompress after lectures.'
      },
      {
        question: 'What if my gym partner cancels often?',
        answer: 'Keep going solo on your scheduled slot so your habit stays tied to the clock rather than someone else’s mood.'
      }
    ]
  },
  {
    slug: 'digital-detox-and-screen-time-tips-for-university-students',
    title: 'A Realistic Digital Detox for University Students (Without Deleting Every App)',
    metaTitle: 'Digital Detox Tips for University Students',
    metaDescription: 'You cannot ditch your phone when timetables, notes, and UPI live on it. Here is a realistic reset to cut doomscrolling and reclaim your attention during college.',
    keywords: [
      'digital detox college students',
      'reduce screen time university',
      'stop doomscrolling hostel',
      'phone addiction tips students',
      'mental clarity college'
    ],
    publishedDate: '2026-12-21',
    modifiedDate: '2026-12-21',
    readTime: '5 min read',
    author: {
      name: 'Nikhil Yadav',
      role: 'Founder & Engineer, Othrhalff',
      avatar: '/favicon.png'
    },
    category: 'Mental Health',
    featuredImage: '/og-image.webp',
    excerpt: 'Extreme “throw your phone in a drawer” detoxes rarely survive one day of college life. Small friction tweaks work far better—and actually stick past exam week.',
    content: [
      'Modern college runs on phones: timetable updates, lab submissions, hostel messages, maps, and payments. Telling students to vanish offline for a week usually collapses by Tuesday morning.',
      '### Separate utility apps from endless feeds',
      'Move messaging, calendar, banking, and notes onto your home screen. Push infinite-scroll video and social apps into a back folder—or sign in only on a laptop browser so scrolling stops being a muscle-memory thumb reflex.',
      '### Protect the first and last 30 minutes of your day',
      'Checking notifications before your feet hit the floor lets other people hijack your nervous system before breakfast. Charging your phone a few steps away from your pillow cuts midnight scrolling dramatically.',
      '### Turn off non-human notifications',
      'Keep alerts on for real humans—family, roommates, lab partners, project teams. Mute algorithmically generated reminders, streak nudges, and promotional pings that just pull you back into loops.',
      '### Replace passive scrolling with one active break',
      'Whenever boredom hits between classes, try a tiny active swap: a ten-minute walk, tea with a friend, stretching, reading five pages, or checking a calm, finite page instead of an endless feed. If you are also dealing with hostel fatigue, read othrhalff.in/blog/dealing-with-hostel-loneliness-and-exam-burnout.'
    ],
    faqs: [
      {
        question: 'Can I do a digital detox while still keeping WhatsApp and college groups?',
        answer: 'Yes. Mute noisy non-urgent groups, disable non-human promotional alerts, and set strict daily limits only on infinite-scroll entertainment apps.'
      },
      {
        question: 'How long does it take to break automatic doomscrolling?',
        answer: 'Even one week of moving distracting apps off your home screen and charging your phone away from your bed noticeably lowers mindless checking.'
      },
      {
        question: 'What is a healthy replacement for late-night scrolling in a hostel?',
        answer: 'Low-stimulation wind-downs like soft music, a short paperback chapter, stretching, or writing tomorrow’s top three tasks on paper.'
      }
    ]
  }
];

