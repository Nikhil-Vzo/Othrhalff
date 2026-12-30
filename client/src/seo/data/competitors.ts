export interface CompetitorData {
  slug: string;
  name: string;
  category: string;
  title: string;
  tagline: string;
  summary: string;
  bestFor: string;
  features: { name: string; othrhalff: string; competitor: string }[];
  verdict: string;
  faqs: { question: string; answer: string }[];
  source: [string, string];
  guides: string[];
}

export const competitorList: CompetitorData[] = [
  {
    slug: 'yikyak',
    name: 'Yik Yak',
    category: 'Anonymous campus boards',
    title: 'Yik Yak vs OthrHalff – Campus boards and messages',
    tagline: "Can you join the conversation at your college?",
    summary: "Yik Yak uses a verified .edu address for college feeds. OthrHalff lets you choose a campus after Google or email sign-in and offers a separate Global feed.",
    bestFor: "Check Yik Yak for an established US college feed. Try OthrHalff for campus discovery with a regular email address.",
    features: [
      { name: "College access", othrhalff: "Choose a college when setting up your profile", competitor: "Verify a .edu address for the college feed" },
      { name: "Outside your school", othrhalff: "Switch between Campus and Global", competitor: "Join interest communities subject to US eligibility" },
      { name: "Starting a conversation", othrhalff: "Comment on a confession or connect through profiles", competitor: "Post, comment or message within the community" },
      { name: "Identity", othrhalff: "Anonymous display on confessions, separate profile cards", competitor: "Anonymous participation on the feed" }
    ],
    verdict: "Imagine your first week in Raipur. You want to know where the theatre club meets, but your email ends in .ac.in. Start with the OthrHalff campus directory and check for recent questions. A listed college alone tells you little about who will answer. If your US school already has an active Yak community, that may be the quickest place for a local reply.",
    faqs: [
      { question: "Can I join a Yik Yak college feed with a personal Gmail address?", answer: "Yik Yak specifies a verified .edu address for college feeds. OthrHalff accepts Google or an email magic link. Selecting a college on OthrHalff does not verify enrolment." },
      { question: "Can people message each other on Yik Yak?", answer: "Yes. Yik Yak supports messaging. OthrHalff also offers profile discovery and chat with matches, separate from posting on the board." }
    ],
    source: ["Yik Yak FAQ","https://yikyak.com/faq"],
    guides: ["yik-yak-and-fizz-alternatives-for-college-students","anonymous-college-confessions-india-guide"]
  },
  {
    slug: 'fizz',
    name: 'Fizz',
    category: 'Anonymous campus boards',
    title: 'Fizz vs OthrHalff – Marketplace or campus chat?',
    tagline: "Are you selling your old desk or looking for a study partner?",
    summary: "Fizz combines community posts with a marketplace. OthrHalff focuses on college profiles, anonymous confessions and conversations between students.",
    bestFor: "Fizz for listings. OthrHalff for meeting people through campus interests.",
    features: [
      { name: "Buying and selling", othrhalff: "No dedicated resale marketplace", competitor: "Marketplace for local listings" },
      { name: "Finding people", othrhalff: "Campus and Global profile discovery", competitor: "Community posts and discussion" },
      { name: "Conversation starter", othrhalff: "Choose study or friendship preferences", competitor: "React to a local post or listing" },
      { name: "Example", othrhalff: "Find someone revising for a viva", competitor: "Look for a used textbook" }
    ],
    verdict: "The night before term starts, a student may need a second-hand calculator and someone to practise with. A listing is the sensible place to start for the calculator. For the second task, put the subject and a time in your OthrHalff bio and look for a study partner.",
    faqs: [
      { question: "Does OthrHalff have a Fizz-style marketplace?", answer: "No. It has community boards and profile matching. Use a dedicated marketplace for buying and selling." },
      { question: "What if my college has no local activity?", answer: "Check another relevant student group or try Global in OthrHalff. A cross-campus conversation can help with a shared subject, even when it cannot answer a local question." }
    ],
    source: ["Fizz on the App Store","https://apps.apple.com/us/app/fizz-your-authentic-community/id1548207780"],
    guides: ["yik-yak-and-fizz-alternatives-for-college-students","jodel-whisper-anonymous-campus-boards-compared"]
  },
  {
    slug: 'jodel',
    name: 'Jodel',
    category: 'Anonymous campus boards',
    title: 'Jodel vs OthrHalff – Nearby posts or campus feeds?',
    tagline: "Which audience should see your question?",
    summary: "Jodel centres anonymous posts around your location. OthrHalff organises campus conversations by the college you choose and offers a Global view.",
    bestFor: "Jodel for neighbourhood questions. OthrHalff for classmates and campus interests.",
    features: [
      { name: "Audience", othrhalff: "A chosen college or Global", competitor: "People in the surrounding area" },
      { name: "Useful question", othrhalff: "When does the design club meet?", competitor: "Which nearby café is still open?" },
      { name: "Discovery", othrhalff: "Profiles, college directory and confessions", competitor: "Local posts and replies" },
      { name: "Away from campus", othrhalff: "Keep your college selection", competitor: "Nearby conversation depends on location" }
    ],
    verdict: "A commuter can live an hour away from classmates. A request for a lost umbrella belongs near the last bus stop. A request for a project partner belongs with students taking the course. Choose the audience before writing the post.",
    faqs: [
      { question: "Is Jodel limited to a single university?", answer: "Jodel describes its community around the local area. That can include neighbours as well as students." },
      { question: "Can I follow campus conversations from home?", answer: "Your selected OthrHalff college determines the campus feed. You can also choose Global." }
    ],
    source: ["Jodel support","https://support.jodel.com/en/articles/120559-what-is-jodel"],
    guides: ["jodel-whisper-anonymous-campus-boards-compared","anonymous-campus-confessions-culture"]
  },
  {
    slug: 'whisper',
    name: 'Whisper',
    category: 'Anonymous campus boards',
    title: 'Whisper vs OthrHalff – Anonymous posting for students',
    tagline: "How much of your story should a small campus see?",
    summary: "Compare the original Whisper app’s anonymous posts and interest groups with OthrHalff campus confessions, global posts and student profiles.",
    bestFor: "For a current campus board, preview the OthrHalff confessions feed.",
    features: [
      { name: "Format", othrhalff: "Text confessions and polls", competitor: "Historically, text over images" },
      { name: "Audience", othrhalff: "Campus or Global", competitor: "Interest groups and broader communities" },
      { name: "Personal contact", othrhalff: "Chat with matches through a separate profile", competitor: "The original app offered direct messages" },
      { name: "Example", othrhalff: "Ask for advice about a course change", competitor: "Share a thought with a broad interest group" }
    ],
    verdict: "The original Whisper stopped operating in January 2025. On a small campus a story about one exact practical exam can identify someone even without their name. Keep only the details needed to ask for advice and choose a broader audience if the situation is distinctive.",
    faqs: [
      { question: "Is this the original Whisper app?", answer: "No. OthrHalff is independent. This page compares formats and does not provide a Whisper download." },
      { question: "Can I post a screenshot anonymously?", answer: "Avoid sharing private conversations. Ask the question in your own words and leave out details that could identify another student." }
    ],
    source: ["eSafety on Whisper","https://www.esafety.gov.au/key-topics/esafety-guide/whisper"],
    guides: ["jodel-whisper-anonymous-campus-boards-compared","anonymous-college-confessions-india-guide"]
  },
  {
    slug: 'omegle',
    name: 'Omegle',
    category: 'Random video chat',
    title: 'Omegle vs OthrHalff – What changed after shutdown?',
    tagline: "What can you use after the original Omegle closed?",
    summary: "Omegle stopped operating in November 2023. Compare its random chat format with OthrHalff accounts, campus profiles, confessions and student chat.",
    bestFor: "For adult students who want a campus connection before starting a conversation.",
    features: [
      { name: "Status", othrhalff: "Active campus platform", competitor: "Original service closed in 2023" },
      { name: "Entry", othrhalff: "Google or email sign-in", competitor: "Formerly anonymous entry" },
      { name: "Audience", othrhalff: "Campus and Global views", competitor: "Randomly paired strangers" },
      { name: "Follow-up", othrhalff: "Match conversations", competitor: "Formerly session-based chats" }
    ],
    verdict: "If a classmate sends a new Omegle link, check the domain. Other sites can reuse a familiar name. Decide if you even need a camera before opening a conversation.",
    faqs: [
      { question: "Did the original Omegle reopen?", answer: "The original service closed in November 2023. Sites using similar names can have different operators and rules." },
      { question: "Do I have to turn on video?", answer: "No. Start with public college pages, confessions or a text conversation with a match." }
    ],
    source: ["eSafety on Omegle","https://www.esafety.gov.au/key-topics/esafety-guide/omegle"],
    guides: ["safe-omegle-alternative-for-college-students-india","random-video-chat-alternatives-ometv-azar-monkey-safety"]
  },
  {
    slug: 'ometv',
    name: 'OmeTV',
    category: 'Random video chat',
    title: 'OmeTV vs OthrHalff – Random video or campus chat?',
    tagline: "Do you want a new face now or a shared campus topic first?",
    summary: "OmeTV offers random video conversations and optional account features. OthrHalff gives adult students campus feeds and profile matching before a chat.",
    bestFor: "OmeTV for video discovery. OthrHalff for a shared college context.",
    features: [
      { name: "First interaction", othrhalff: "Browse profiles or posts", competitor: "Start a random video conversation" },
      { name: "Finding people", othrhalff: "College and Global feeds", competitor: "Random video matching" },
      { name: "Follow-up", othrhalff: "Chat with your matches", competitor: "Signed-in users can access friends and profiles" },
      { name: "Starting without video", othrhalff: "Read a campus board", competitor: "Video is central to the experience" }
    ],
    verdict: "If the goal is practising English with someone new, a spontaneous conversation may suit you. For regular interview practice, look for a partner who shares your availability and agree on a second session.",
    faqs: [
      { question: "Does OmeTV have friends and profiles?", answer: "Yes. OmeTV describes both as benefits of signing in." },
      { question: "Can I meet someone without sharing my phone number?", answer: "Keep your conversation in the app. A match does not require exchanging contact details." }
    ],
    source: ["OmeTV FAQ","https://ome.tv/faq/"],
    guides: ["random-video-chat-alternatives-ometv-azar-monkey-safety","safe-omegle-alternative-for-college-students-india"]
  },
  {
    slug: 'azar',
    name: 'Azar',
    category: 'Random video chat',
    title: 'Azar vs OthrHalff – Video filters or shared interests?',
    tagline: "Choose what you want to have in common.",
    summary: "Azar offers video discovery with paid options for certain filters. Compare that with OthrHalff campus selection, interests and chat for students.",
    bestFor: "Azar for video discovery across regions. OthrHalff for finding classmates and study partners.",
    features: [
      { name: "Selection", othrhalff: "College and shared interests", competitor: "Video discovery with region and gender options" },
      { name: "Cost to consider", othrhalff: "Campus selection is part of setup", competitor: "Some custom filters use Gems" },
      { name: "First topic", othrhalff: "A course, club or study goal", competitor: "A live introduction" },
      { name: "Other ways in", othrhalff: "Browse campus posts and personality guides", competitor: "Start from video discovery" }
    ],
    verdict: "A language exchange and a lab group need different introductions. Check what a region filter costs before selecting it. For a lab group, specify your branch, the experiment and a time you can meet.",
    faqs: [
      { question: "Are all Azar filters free?", answer: "Azar says some gender and region choices use Gems. Check the current cost in your account before choosing a filter." },
      { question: "Does a campus selection prove identity?", answer: "No. Treat a selected college as profile information. Avoid sending identity documents to another user." }
    ],
    source: ["Azar features","https://azarlive.com/"],
    guides: ["random-video-chat-alternatives-ometv-azar-monkey-safety","safe-omegle-alternative-for-college-students-india"]
  },
  {
    slug: 'monkey',
    name: 'Monkey',
    category: 'Random video chat',
    title: 'Monkey vs OthrHalff – Squad video or campus friends?',
    tagline: "Are you bringing a friend or trying to find one?",
    summary: "Monkey includes random video and Squad chat with a friend. OthrHalff offers a campus directory, college conversations and individual matches.",
    bestFor: "Monkey for joining video with a friend. OthrHalff for making a first campus connection.",
    features: [
      { name: "Starting point", othrhalff: "Pick a college and build a profile", competitor: "Join a video conversation" },
      { name: "With friends", othrhalff: "Look for shared interests and campus activities", competitor: "Squad mode lets friends participate together" },
      { name: "Without a camera", othrhalff: "Browse posts and text with matches", competitor: "Live video is a central feature" },
      { name: "Conversation topic", othrhalff: "A campus event or shared class", competitor: "A spontaneous introduction" }
    ],
    verdict: "Two friends might be happy to try a video call together. Someone arriving at college alone may prefer to ask about a club before starting any live conversation. Agree with everyone in the room before using a shared camera.",
    faqs: [
      { question: "Can two friends join Monkey together?", answer: "Monkey advertises Squad video chat. Check the current app for availability." },
      { question: "Does OthrHalff require a video introduction?", answer: "No. You can start with a profile, public campus information or text chat." }
    ],
    source: ["Monkey video chat","https://www.monkey.app/"],
    guides: ["random-video-chat-alternatives-ometv-azar-monkey-safety","safe-omegle-alternative-for-college-students-india"]
  },
  {
    slug: 'tinder',
    name: 'Tinder',
    category: 'Dating and matching',
    title: 'Tinder vs OthrHalff – College Mode and campus life',
    tagline: "A date, a doubles partner or both?",
    summary: "Tinder U focuses dating discovery on students at eligible schools. OthrHalff adds campus boards, friendship preferences and study partner discovery.",
    bestFor: "Tinder for dating. OthrHalff for friendships, activities and campus conversations.",
    features: [
      { name: "College access", othrhalff: "Choose your college at signup", competitor: "College Mode at eligible schools" },
      { name: "First contact", othrhalff: "Campus posts or profile matching", competitor: "Dating profiles and matches" },
      { name: "Social goal", othrhalff: "Study, friendship and campus connections", competitor: "Dating discovery" },
      { name: "Before signing up", othrhalff: "Browse public campus pages", competitor: "Check Tinder U eligibility" }
    ],
    verdict: "A badminton partner for Tuesday and a date on Friday are different requests. Put the activity and time in your campus profile. If you are looking for dates, make that clear before someone agrees to meet.",
    faqs: [
      { question: "Does Tinder have a college feature?", answer: "Yes. Tinder U, also called College Mode, focuses Discovery on students at eligible schools." },
      { question: "Can I use OthrHalff for friendship only?", answer: "Yes. Choose a friendship preference and describe an activity you would enjoy with someone else." }
    ],
    source: ["Tinder U and College Mode","https://www.help.tinder.com/hc/en-us/articles/360015516052-Tinder-U-College-Mode"],
    guides: ["why-swipe-apps-failed-college-students","best-apps-to-make-friends-in-college-india"]
  },
  {
    slug: 'bumble',
    name: 'Bumble',
    category: 'Dating and matching',
    title: 'Bumble vs OthrHalff – Starting a conversation',
    tagline: "What would you say after a match?",
    summary: "Compare Bumble’s opening messages with OthrHalff campus questions, shared interests and student profiles. See examples for a date or a first campus meetup.",
    bestFor: "Check which Bumble experience you want. Try OthrHalff for college-specific introductions.",
    features: [
      { name: "Context", othrhalff: "Campus and Global feeds", competitor: "Matches within the Bumble experience you use" },
      { name: "First message", othrhalff: "Start from a campus topic or match", competitor: "Bumble describes an opening message from each match" },
      { name: "Before matching", othrhalff: "Comment on a public confession", competitor: "Browse profiles in the app" },
      { name: "Example", othrhalff: "Anyone going to the film club screening?", competitor: "Which film would you go back to see twice?" }
    ],
    verdict: "Here we compare the Bumble dating experience. A question about a photo works well when two people have matched. If you want several students to recommend a film society, a campus question gives more people a chance to answer.",
    faqs: [
      { question: "Who sends the first message on Bumble?", answer: "Bumble’s current conversation guide describes an opening message for each person before the full chat opens. Check the prompts in your version." },
      { question: "Can I ask a campus question before matching?", answer: "OthrHalff lets signed-in students post to a community board. Keep the question general and avoid personal details." }
    ],
    source: ["Bumble conversation guide","https://support.bumble.com/hc/en-us/articles/36679912947229-How-conversations-start-on-Bumble"],
    guides: ["how-to-make-friends-in-college-without-feeling-awkward","best-apps-to-make-friends-in-college-india"]
  },
  {
    slug: 'hinge',
    name: 'Hinge',
    category: 'Dating and matching',
    title: 'Hinge vs OthrHalff – Profile prompts and campus life',
    tagline: "How much can a single prompt tell you?",
    summary: "Hinge lets people like a specific photo or prompt and add a comment. OthrHalff gives students campus profiles, shared interests and public conversations.",
    bestFor: "Hinge for dating prompts. OthrHalff for meeting students through shared activities.",
    features: [
      { name: "First impression", othrhalff: "College, interests and bio", competitor: "Photos and prompts" },
      { name: "How to respond", othrhalff: "Chat with a match or join a campus discussion", competitor: "Like a prompt or photo and add a comment" },
      { name: "Primary use", othrhalff: "Study partners and campus friendships", competitor: "Dating" },
      { name: "Example", othrhalff: "I need a teammate for quiz night", competitor: "My favourite trivia category is film music" }
    ],
    verdict: "Take the same detail and give it two endings. On Hinge, ask which film soundtrack a match knows by heart. On OthrHalff, invite a student who likes film music to join your team at the society quiz.",
    faqs: [
      { question: "Can you comment when sending a Hinge Like?", answer: "Yes. The Hinge help guide describes adding a comment to a Like on a photo or prompt." },
      { question: "What should I put in a student bio?", answer: "Give someone an easy first question. Name a favourite activity and say when you next plan to do it." }
    ],
    source: ["Hinge Likes","https://help.hinge.co/hc/en-us/articles/36311632894995-Likes"],
    guides: ["why-swipe-apps-failed-college-students","gen-z-wants-2026-beyond-algorithm"]
  },
  {
    slug: 'discord',
    name: 'Discord',
    category: 'Student communities',
    title: 'Discord vs OthrHalff – Finding a group or running one',
    tagline: "Do you already know the people you need to reach?",
    summary: "Discord organises ongoing discussion into servers and channels. OthrHalff helps students discover campus communities and people before they have a group link.",
    bestFor: "Discord for organising an existing society. OthrHalff for reaching students outside it.",
    features: [
      { name: "Structure", othrhalff: "College pages, profile cards and boards", competitor: "Servers with text and voice channels" },
      { name: "Joining in", othrhalff: "Browse the public directory", competitor: "Join a server through an invite or discovery" },
      { name: "Useful for", othrhalff: "Finding a project partner", competitor: "Keeping project discussions organised" },
      { name: "Example", othrhalff: "Invite beginners to a film club", competitor: "Coordinate rehearsals with the crew" }
    ],
    verdict: "A film society can use both. Publish an open call with a time and a public venue. Once volunteers opt in, invite them to a server with a schedule channel and a space for each crew. Keep personal details out of the open call.",
    faqs: [
      { question: "Do I need an invite to browse OthrHalff campuses?", answer: "No. The campus directory is public. Sign in to set up a profile and participate." },
      { question: "Should my club move all its conversations?", answer: "Keep a working server if your members use it. A campus board can help new students find the club in the first place." }
    ],
    source: ["Discord beginner guide","https://support.discord.com/hc/en-us/articles/360045138571-Beginner-s-Guide-to-Discord"],
    guides: ["student-connections-in-2026-reinvented","how-to-find-study-partners-in-college"]
  },
  {
    slug: 'chatroulette',
    name: "Chatroulette",
    category: "Random video chat",
    title: "Chatroulette vs OthrHalff for college students",
    tagline: "Do you want a language exchange or a classmate?",
    summary: "Chatroulette matches strangers for live conversations with country and language preferences. OthrHalff lets students explore a campus, compare interests and start with a message.",
    bestFor: "Choose Chatroulette for a spontaneous conversation. Choose OthrHalff when you want to find someone who shares a campus or a study goal.",
    features: [
      {name: "First step",othrhalff: "Browse a campus or student profile",competitor: "Set preferences and start a random chat"},
      {name: "Who you meet",othrhalff: "Students who choose a campus and share interests",competitor: "Random partners, with country and language preferences"},
      {name: "Camera choice",othrhalff: "Start in text and call a match later",competitor: "Video chat with a text option on mobile"},
      {name: "Something to do together",othrhalff: "Play Would You Rather inside a chat",competitor: "Practise a language in a live conversation"}
    ],
    verdict: "If you have a ten-minute break before French class, a random conversation can give you practice introducing yourself. If you need someone to rehearse the same oral exam twice a week, look for a classmate and agree on a schedule. For either option, ask before switching from text to video.",
    faqs: [
      {question: "Can I choose a language on Chatroulette?",answer: "Yes. Chatroulette lists language and country preferences. The person you meet is still randomly matched."},
      {question: "Can I find a particular college on Chatroulette?",answer: "A country filter cannot guarantee a particular university. OthrHalff has a campus directory, though a selected campus does not verify enrolment."}
    ],
    source: ["Chatroulette matching guide","https://chatroulette.com/"],
    guides: ["ometv-vs-monkey","random-video-chat-alternatives-ometv-azar-monkey-safety"]
  },
  {
    slug: 'reddit',
    name: "Reddit",
    category: "Campus communities",
    title: "Reddit vs OthrHalff for campus questions and friends",
    tagline: "Are you looking for an answer or a study partner?",
    summary: "Reddit organises discussion into user-run communities. OthrHalff combines campus boards with student profiles, chat games and calls for college students aged 18+.",
    bestFor: "Search Reddit for past discussions. Try OthrHalff to find someone who wants to study or join an activity with you.",
    features: [
      {name: "Where to start",othrhalff: "Select your university or browse a campus board",competitor: "Search for a subreddit about the school or subject"},
      {name: "Before posting",othrhalff: "Read public confessions and community guidelines",competitor: "Read the subreddit’s description and local rules"},
      {name: "How others see you",othrhalff: "Anonymous confession display and separate student profiles",competitor: "A Reddit account can build a visible history across communities"},
      {name: "Finding a partner",othrhalff: "Browse interests and chat after matching",competitor: "Ask in a relevant thread if community rules allow it"}
    ],
    verdict: "For a question about changing majors, a subreddit can surface advice from several cohorts. Check the year before relying on it. For a mock interview this Friday, a student profile and a short call can help you find a partner. Keep personal contact details out of public posts.",
    faqs: [
      {question: "Does every university have a subreddit?",answer: "There is no guarantee that a community exists for a particular university or that students still use it. Look for recent replies."},
      {question: "Is OthrHalff affiliated with Reddit?",answer: "No. The two services run independently. A campus name on either platform does not establish university endorsement."}
    ],
    source: ["Reddit Help on communities","https://support.reddithelp.com/hc/en-us/articles/204533569-What-are-communities-or-subreddits"],
    guides: ["fizz-vs-yik-yak-vs-reddit","ewu-strangers-east-west-university-dhaka"]
  },
];
