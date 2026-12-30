export interface ReadingLinks {
  related: string[];
  compare?: string[];
  sources?: [string, string][];
  action?: [string, string];
}

export const readingLinks: Record<string, ReadingLinks> = {
  'ometv-vs-monkey': {
    related: ["random-video-chat-alternatives-ometv-azar-monkey-safety","safe-omegle-alternative-for-college-students-india","how-to-make-friends-in-college-without-feeling-awkward"],
    compare: ["ometv","monkey","chatroulette"],
    sources: [["OmeTV FAQ","https://ome.tv/faq/"],["Monkey Solo and Squad","https://www.monkey.app/"],["Chatroulette matching guide","https://chatroulette.com/"]],
    action: ["Compare Chatroulette with OthrHalff","/vs/chatroulette"]
  },
  'fizz-vs-yik-yak-vs-reddit': {
    related: ["yik-yak-and-fizz-alternatives-for-college-students","anonymous-campus-confessions-culture","jodel-whisper-anonymous-campus-boards-compared"],
    compare: ["fizz","yikyak","reddit"],
    sources: [["Fizz on the App Store","https://apps.apple.com/us/app/fizz-your-authentic-community/id1548207780"],["Yik Yak FAQ","https://yikyak.com/faq"],["Reddit Help on communities","https://support.reddithelp.com/hc/en-us/articles/204533569-What-are-communities-or-subreddits"]],
    action: ["Browse campus boards","/tea"]
  },
  'ewu-strangers-east-west-university-dhaka': {
    related: ["how-to-find-study-partners-in-college","how-to-survive-freshers-week-and-find-your-circle","fizz-vs-yik-yak-vs-reddit"],
    compare: ["reddit","discord"],
    sources: [["East West University clubs","https://www.ewubd.edu/clubs"]],
    action: ["Open the EWU campus board","/tea/east-west-university"]
  },
  'infj-vs-infp-college-friendships': {
    related: ["infp-intj-enfp-infj-campus-compatibility-guide","best-study-partner-by-personality-type","introvert-vs-extrovert-making-friends-in-college"],
    compare: [],
    sources: [["Myers & Briggs Foundation type descriptions","https://www.myersbriggs.org/my-mbti-personality-type/the-16-mbti-personality-types/"]],
    action: ["Compare your answers on Vibe","/vibe"]
  },
  'why-swipe-apps-failed-college-students': {
    related: ["gen-z-wants-2026-beyond-algorithm", "best-apps-to-make-friends-in-college-india", "why-personality-matching-beats-random-swiping"],
    compare: ["tinder", "hinge", "bumble"],
    sources: [["Tinder U and College Mode", "https://www.help.tinder.com/hc/en-us/articles/360015516052-Tinder-U-College-Mode"],["Hinge Likes", "https://help.hinge.co/hc/en-us/articles/36311632894995-Likes"]],
    action: ["Explore the personality quiz", "/vibe"]
  },
  'how-to-find-study-partners-in-college': {
    related: ["ewu-strangers-east-west-university-dhaka", "best-study-partner-by-personality-type", "student-connections-in-2026-reinvented", "dealing-with-hostel-loneliness-and-exam-burnout"],
    compare: ["discord"],
    sources: [["Discord beginner guide", "https://support.discord.com/hc/en-us/articles/360045138571-Beginner-s-Guide-to-Discord"]],
    action: ["Find your campus", "/campus"]
  },
  'anonymous-campus-confessions-culture': {
    related: ["anonymous-college-confessions-india-guide", "jodel-whisper-anonymous-campus-boards-compared", "zero-clout-anxiety-disappearing-stories"],
    compare: ["yikyak", "jodel"],
    action: ["Read campus confessions", "/confessions"]
  },
  'zero-clout-anxiety-disappearing-stories': {
    related: ["anonymous-campus-confessions-culture", "gen-z-wants-2026-beyond-algorithm", "anonymous-college-confessions-india-guide"],
    compare: ["jodel"],
    action: ["Explore Sparx", "/sparx"]
  },
  'how-to-make-friends-in-college-without-feeling-awkward': {
    related: ["how-to-survive-freshers-week-and-find-your-circle", "introvert-vs-extrovert-making-friends-in-college", "dealing-with-hostel-loneliness-and-exam-burnout"],
    compare: ["bumble", "discord"],
    action: ["Find your campus", "/campus"]
  },
  'student-connections-in-2026-reinvented': {
    related: ["how-to-find-study-partners-in-college", "entp-intp-entj-enfj-college-dynamics", "chhattisgarh-college-guide-nit-raipur-amity-iit-bhilai"],
    compare: ["discord"],
    sources: [["Discord beginner guide", "https://support.discord.com/hc/en-us/articles/360045138571-Beginner-s-Guide-to-Discord"]],
    action: ["Discover student communities", "/campus"]
  },
  'gen-z-wants-2026-beyond-algorithm': {
    related: ["how-to-make-friends-in-college-without-feeling-awkward", "why-personality-matching-beats-random-swiping", "sparx-fm-the-rise-of-24-7-campus-radio"],
    compare: ["hinge", "tinder"],
    sources: [["Hinge Likes", "https://help.hinge.co/hc/en-us/articles/36311632894995-Likes"]],
    action: ["Try the personality quiz", "/vibe"]
  },
  'sparx-fm-the-rise-of-24-7-campus-radio': {
    related: ["gen-z-wants-2026-beyond-algorithm", "student-connections-in-2026-reinvented", "how-to-make-friends-in-college-without-feeling-awkward"],
    compare: ["discord"],
    action: ["Open Sparx FM", "/sparx/music?room=Campus_PCO_247"]
  },
  'chhattisgarh-college-guide-nit-raipur-amity-iit-bhilai': {
    related: ["how-to-survive-freshers-week-and-find-your-circle", "student-connections-in-2026-reinvented", "how-to-find-study-partners-in-college"],
    compare: ["discord"],
    sources: [["NIT Raipur Click Club", "https://clickclub.nitrr.ac.in/index.html"],["Amity Raipur student clubs", "https://amity.edu/raipur/student-clubs"]],
    action: ["Browse colleges", "/campus"]
  },
  'safe-omegle-alternative-for-college-students-india': {
    related: ["random-video-chat-alternatives-ometv-azar-monkey-safety", "yik-yak-and-fizz-alternatives-for-college-students", "best-apps-to-make-friends-in-college-india"],
    compare: ["omegle", "ometv", "azar", "monkey"],
    sources: [["eSafety on Omegle", "https://www.esafety.gov.au/key-topics/esafety-guide/omegle"],["eSafety on random chat risks", "https://www.esafety.gov.au/key-topics/esafety-guide/omegleme"]],
    action: ["Read the safety guide", "/safety"]
  },
  'anonymous-college-confessions-india-guide': {
    related: ["anonymous-campus-confessions-culture", "jodel-whisper-anonymous-campus-boards-compared", "yik-yak-and-fizz-alternatives-for-college-students"],
    compare: ["yikyak", "fizz", "whisper"],
    sources: [["eSafety on Whisper", "https://www.esafety.gov.au/key-topics/esafety-guide/whisper"]],
    action: ["Find a campus board", "/tea"]
  },
  'yik-yak-and-fizz-alternatives-for-college-students': {
    related: ["fizz-vs-yik-yak-vs-reddit", "jodel-whisper-anonymous-campus-boards-compared", "anonymous-college-confessions-india-guide", "best-apps-to-make-friends-in-college-india"],
    compare: ["yikyak", "fizz", "jodel", "discord"],
    sources: [["Yik Yak FAQ", "https://yikyak.com/faq"],["Fizz on the App Store", "https://apps.apple.com/us/app/fizz-your-authentic-community/id1548207780"],["Jodel support", "https://support.jodel.com/en/articles/120559-what-is-jodel"],["Discord beginner guide", "https://support.discord.com/hc/en-us/articles/360045138571-Beginner-s-Guide-to-Discord"]],
    action: ["Browse campus boards", "/tea"]
  },
  'best-apps-to-make-friends-in-college-india': {
    related: ["how-to-make-friends-in-college-without-feeling-awkward", "yik-yak-and-fizz-alternatives-for-college-students", "why-swipe-apps-failed-college-students"],
    compare: ["discord", "tinder", "hinge", "bumble"],
    sources: [["Discord beginner guide", "https://support.discord.com/hc/en-us/articles/360045138571-Beginner-s-Guide-to-Discord"],["Tinder U and College Mode", "https://www.help.tinder.com/hc/en-us/articles/360015516052-Tinder-U-College-Mode"],["Hinge Likes", "https://help.hinge.co/hc/en-us/articles/36311632894995-Likes"]],
    action: ["Find your campus", "/campus"]
  },
  'random-video-chat-alternatives-ometv-azar-monkey-safety': {
    related: ["ometv-vs-monkey", "safe-omegle-alternative-for-college-students-india", "anonymous-college-confessions-india-guide", "best-apps-to-make-friends-in-college-india"],
    compare: ["ometv", "azar", "monkey", "omegle"],
    sources: [["OmeTV FAQ", "https://ome.tv/faq/"],["Azar features", "https://azarlive.com/"],["Monkey video chat", "https://www.monkey.app/"],["eSafety on random chat risks", "https://www.esafety.gov.au/key-topics/esafety-guide/omegleme"]],
    action: ["See OthrHalff safety tools", "/safety"]
  },
  'how-to-survive-freshers-week-and-find-your-circle': {
    related: ["chhattisgarh-college-guide-nit-raipur-amity-iit-bhilai", "how-to-make-friends-in-college-without-feeling-awkward", "dealing-with-hostel-loneliness-and-exam-burnout"],
    compare: ["discord"],
    action: ["Explore campuses", "/campus"]
  },
  'dealing-with-hostel-loneliness-and-exam-burnout': {
    related: ["how-to-find-study-partners-in-college", "how-to-make-friends-in-college-without-feeling-awkward", "introvert-vs-extrovert-making-friends-in-college"],
    sources: [["NHS guidance on loneliness", "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/feeling-lonely/"],["NHS exam preparation", "https://www.nhs.uk/mental-health/children-and-young-adults/help-for-teenagers-young-adults-and-students/tips-on-preparing-for-exams/"]],
    action: ["Read about student friendships", "/blog/how-to-make-friends-in-college-without-feeling-awkward"]
  },
  'jodel-whisper-anonymous-campus-boards-compared': {
    related: ["anonymous-campus-confessions-culture", "yik-yak-and-fizz-alternatives-for-college-students", "anonymous-college-confessions-india-guide"],
    compare: ["jodel", "whisper", "yikyak"],
    sources: [["Jodel support", "https://support.jodel.com/en/articles/120559-what-is-jodel"],["eSafety on Whisper", "https://www.esafety.gov.au/key-topics/esafety-guide/whisper"]],
    action: ["Browse campus boards", "/tea"]
  },
  'find-your-campus-personality-archetype-guide': {
    related: ["personality-test-for-college-students-guide", "mbti-personality-types-explained-for-students", "introvert-vs-extrovert-making-friends-in-college"]
  },
  'personality-test-for-college-students-guide': {
    related: ["find-your-campus-personality-archetype-guide", "mbti-personality-types-explained-for-students", "why-personality-matching-beats-random-swiping"]
  },
  'mbti-personality-types-explained-for-students': {
    related: ["infp-intj-enfp-infj-campus-compatibility-guide", "entp-intp-entj-enfj-college-dynamics", "isfp-istp-esfp-estp-college-life-guide"]
  },
  'introvert-vs-extrovert-making-friends-in-college': {
    related: ["how-to-make-friends-in-college-without-feeling-awkward", "how-to-survive-freshers-week-and-find-your-circle", "isfj-istj-esfj-estj-campus-friendships"]
  },
  'infp-intj-enfp-infj-campus-compatibility-guide': {
    related: ["infj-vs-infp-college-friendships", "mbti-personality-types-explained-for-students", "introvert-vs-extrovert-making-friends-in-college", "why-personality-matching-beats-random-swiping"]
  },
  'best-study-partner-by-personality-type': {
    related: ["how-to-find-study-partners-in-college", "entp-intp-entj-enfj-college-dynamics", "dealing-with-hostel-loneliness-and-exam-burnout"]
  },
  'why-personality-matching-beats-random-swiping': {
    related: ["gen-z-wants-2026-beyond-algorithm", "why-swipe-apps-failed-college-students", "find-your-campus-personality-archetype-guide"]
  },
  'entp-intp-entj-enfj-college-dynamics': {
    related: ["student-connections-in-2026-reinvented", "best-study-partner-by-personality-type", "mbti-personality-types-explained-for-students"]
  },
  'isfp-istp-esfp-estp-college-life-guide': {
    related: ["chhattisgarh-college-guide-nit-raipur-amity-iit-bhilai", "how-to-survive-freshers-week-and-find-your-circle", "mbti-personality-types-explained-for-students"]
  },
  'isfj-istj-esfj-estj-campus-friendships': {
    related: ["introvert-vs-extrovert-making-friends-in-college", "how-to-make-friends-in-college-without-feeling-awkward", "mbti-personality-types-explained-for-students"]
  },
  'signs-someone-likes-you-in-college-without-making-it-weird': {
    related: ["how-to-text-your-college-crush-first-message-ideas", "why-personality-matching-beats-random-swiping", "how-to-make-friends-in-college-without-feeling-awkward"]
  },
  'how-to-text-your-college-crush-first-message-ideas': {
    related: ["signs-someone-likes-you-in-college-without-making-it-weird", "how-to-make-friends-in-college-without-feeling-awkward", "introvert-vs-extrovert-making-friends-in-college"]
  },
  'late-night-exam-prep-tips-for-hostel-students': {
    related: ["dealing-with-hostel-loneliness-and-exam-burnout", "how-to-find-study-partners-in-college", "best-study-partner-by-personality-type"]
  },
  'things-every-college-freshman-wishes-they-knew': {
    related: ["how-to-survive-freshers-week-and-find-your-circle", "how-to-make-friends-in-college-without-feeling-awkward", "dealing-with-hostel-loneliness-and-exam-burnout"]
  },
  'best-free-apps-every-college-student-india-needs': {
    related: ["best-apps-to-make-friends-in-college-india", "how-to-find-study-partners-in-college", "digital-detox-and-screen-time-tips-for-university-students"]
  },
  'why-gen-z-prefers-small-group-chats-over-social-media': {
    related: ["zero-clout-anxiety-disappearing-stories", "gen-z-wants-2026-beyond-algorithm", "digital-detox-and-screen-time-tips-for-university-students"]
  },
  'how-to-find-a-gym-partner-or-workout-buddy-in-college': {
    related: ["how-to-make-friends-in-college-without-feeling-awkward", "things-every-college-freshman-wishes-they-knew", "introvert-vs-extrovert-making-friends-in-college"]
  },
  'digital-detox-and-screen-time-tips-for-university-students': {
    related: ["why-gen-z-prefers-small-group-chats-over-social-media", "dealing-with-hostel-loneliness-and-exam-burnout", "late-night-exam-prep-tips-for-hostel-students"]
  }
};
