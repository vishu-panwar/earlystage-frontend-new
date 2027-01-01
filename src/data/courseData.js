export const COURSE_OUTLINE = [
  {
    title: 'Find a problem worth solving',
    sheet: 'Customer interview guide',
    lessons: [
      'Define your first customer',
      'Ask better interview questions',
      'Spot signs of real demand',
    ],
  },
  {
    title: 'Test your idea with customers',
    sheet: 'Idea validation checklist',
    lessons: [
      'Map the alternatives',
      'Build a small, testable offer',
      'Run a demand experiment',
    ],
  },
  {
    title: 'Choose a business model & price',
    sheet: 'Pricing and margin worksheet',
    lessons: [
      'Choose how you’ll earn',
      'Calculate your contribution margin',
      'Test what customers will pay',
    ],
  },
  {
    title: 'Build your brand & launch plan',
    sheet: 'One-page launch plan',
    lessons: [
      'Write your positioning statement',
      'Design a clear product page',
      'Plan your first launch week',
    ],
  },
  {
    title: 'Win your first customers',
    sheet: 'Sales and outreach tracker',
    lessons: [
      'Pick a sales channel',
      'Write your first outreach message',
      'Handle objections and close a sale',
    ],
  },
  {
    title: 'Measure results & plan your growth',
    sheet: '30-day growth planner',
    lessons: [
      'Read your first sales funnel',
      'Find the reason people return',
      'Choose your next 30-day experiment',
    ],
  },
]

export const TOTAL_LESSONS = COURSE_OUTLINE.reduce(
  (sum, mod) => sum + mod.lessons.length,
  0
)

export const FREE_LESSON = {
  intro:
    'A first customer is someone you can find this week. Start with what they are trying to do, when the problem shows up and what they do about it today.',
  steps: [
    'Choose a situation you can observe. Think of the last time someone struggled with the problem. Where were they? What triggered it?',
    'Describe the workaround. People who already spend time or money fixing the problem are good candidates for a first conversation.',
    'Identify a place you can reach five people in that situation. This might be a local market, a coworking space or a community you already belong to.',
  ],
  example:
    'Imagine a refillable lunch service. “Busy professionals” is too broad to test. Try “designers at the coworking space next door who order lunch at their desks because they only have a short break”. You now know where to go and what to ask about.',
  exercise:
    'Complete this sentence for your own idea. My first customers are ___ who struggle with ___ when ___. Today they ___. I can reach five of them at ___.',
}

export const COURSE_FAQ = [
  [
    'Who can take the course?',
    'First-time founders, aspiring entrepreneurs and existing brand teams can all join. Bring an idea you want to test or a product you already sell. No prior startup experience is required.',
  ],
  [
    'How do I get access to the paid course?',
    'Request enrolment and review the fee and payment instructions from EarlyStage. Once your payment is confirmed, use your access code to open all 18 lessons and six worksheets. The first lesson is free to preview.',
  ],
  [
    'Can I take the course without incubation?',
    'Yes. You can enrol in the course on its own. Incubation is optional, has a separate fee and can be requested later.',
  ],
  [
    'Does EarlyStage take any equity?',
    'No. EarlyStage takes 0% equity for the course and incubation. You pay for the support you choose and retain ownership of your business.',
  ],
  [
    'What happens when I request incubation?',
    'Share your startup stage and your main challenge. The team can then discuss fit, availability, mentoring scope and the separate fee with you. A request does not guarantee a place or funding.',
  ],
]

export const COURSE_STAGES = [
  'Exploring an idea',
  'Testing a product',
  'Preparing to launch',
  'Already selling',
  'Growing a brand',
]
