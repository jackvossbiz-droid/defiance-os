// 8 categories × 3 questions = 24 questions.
// Options are ordered worst-to-best preparedness and score 0 / 33 / 66 / 100.
export const OPTION_SCORES = [0, 33, 66, 100]

export const CATEGORIES = [
  {
    id: 'food',
    name: 'Food Security',
    questions: [
      {
        text: 'If stores closed today, how long could your household eat from food already in your home?',
        options: [
          'Less than 3 days',
          '3–7 days',
          '1–4 weeks',
          'More than a month',
        ],
      },
      {
        text: 'Do you keep long-shelf-life staples (rice, beans, canned goods, freeze-dried meals) that you rotate before they expire?',
        options: [
          'No — we buy as we go',
          'A few extra cans, no system',
          'A small rotated stockpile (1–2 weeks)',
          'A deep rotated stockpile (1+ month) with an inventory',
        ],
      },
      {
        text: 'Could you produce or preserve any of your own food (garden, fishing, hunting, canning, dehydrating)?',
        options: [
          'No ability or supplies',
          'Some supplies, never tried',
          'One working method (e.g. a producing garden)',
          'Multiple methods I practice every season',
        ],
      },
    ],
  },
  {
    id: 'water',
    name: 'Water',
    questions: [
      {
        text: 'How much stored drinking water do you have per person (1 gallon per person per day)?',
        options: [
          'None',
          '1–2 days per person',
          '3–13 days per person',
          '14+ days per person',
        ],
      },
      {
        text: 'If tap water became unsafe, how would you make water drinkable?',
        options: [
          'No way to treat water',
          'Boiling only',
          'A portable filter (e.g. squeeze or straw filter)',
          'A high-capacity gravity filter plus a chemical or UV backup',
        ],
      },
      {
        text: 'Do you know the natural water sources (creek, pond, spring) within walking distance of your home — and how to treat water from them?',
        options: [
          "No idea where I'd find water",
          'I could probably find something',
          'I know one reliable source',
          'I know several sources and exactly how to collect and treat from each',
        ],
      },
    ],
  },
  {
    id: 'energy',
    name: 'Energy',
    questions: [
      {
        text: 'In a multi-day power outage, how long could you keep phones, lights, and essential devices running?',
        options: [
          'Until the batteries die',
          'A day or so on power banks',
          '2–3 days with a generator or power station',
          'Indefinitely with solar plus battery storage',
        ],
      },
      {
        text: 'Could you heat (or cool) at least one room of your home without grid power?',
        options: [
          'No backup at all',
          'Blankets and layers only',
          'One backup method (wood stove, propane heater, etc.)',
          'A tested backup method plus stored fuel for 2+ weeks',
        ],
      },
      {
        text: 'Do you store fuel (gasoline, propane, firewood) safely and rotate it?',
        options: [
          'No fuel stored',
          "A partial tank or one propane bottle, whatever's around",
          'Enough for several days, loosely managed',
          '2+ weeks of fuel, stored safely and rotated on a schedule',
        ],
      },
    ],
  },
  {
    id: 'comms',
    name: 'Communications',
    questions: [
      {
        text: 'If cell networks went down right now, how would you reach the people in your household?',
        options: [
          'No plan — I’d have no way to reach them',
          "I'd hope texts eventually go through",
          'We have a pre-agreed meeting place and check-in plan',
          'We carry two-way radios (GMRS/FRS/ham) plus a written plan',
        ],
      },
      {
        text: 'How would you receive emergency information (alerts, weather, evacuation orders) without internet or TV?',
        options: [
          "I wouldn't",
          'Car radio, if I think of it',
          'A battery or hand-crank AM/FM radio',
          'A NOAA weather-alert radio plus a scanner or ham receiver',
        ],
      },
      {
        text: 'Does your household have a written emergency contact plan, including an out-of-area contact everyone knows to call?',
        options: [
          'No plan of any kind',
          "We've talked about it once",
          'A plan exists but only in our heads',
          'A written plan with an out-of-area contact, copied into every go-bag and phone',
        ],
      },
    ],
  },
  {
    id: 'finance',
    name: 'Financial Resilience',
    questions: [
      {
        text: 'If card networks and ATMs went down for a week, how much cash could you put your hands on at home?',
        options: [
          'None',
          'Under $100',
          '$100–$500',
          '$500+ kept in small bills',
        ],
      },
      {
        text: 'How many months of essential expenses do you hold in an emergency fund?',
        options: [
          'No emergency fund',
          'Less than 1 month',
          '1–3 months',
          'More than 3 months',
        ],
      },
      {
        text: 'Are your critical documents (IDs, insurance, deeds, medical records) copied and ready to grab in an evacuation?',
        options: [
          "Scattered — I couldn't find them quickly",
          'I know where most of them are',
          'Copies exist but not in one grab-ready place',
          'Physical + encrypted digital copies in a grab-ready folder',
        ],
      },
    ],
  },
  {
    id: 'security',
    name: 'Security',
    questions: [
      {
        text: 'How hardened are the entry points of your home (doors, windows, locks, exterior lighting)?',
        options: [
          'Standard builder locks, some doors left unlocked',
          'Decent locks, used inconsistently',
          'Quality deadbolts used consistently, motion lighting',
          'Reinforced strike plates, longer screws, lighting, and camera or alarm coverage',
        ],
      },
      {
        text: 'If someone tried to force entry at 2 a.m., does everyone in the household know what to do?',
        options: [
          'No plan — we’d improvise',
          "I have a rough idea; others don't",
          'We have a plan (safe room, call, who does what) but never practiced it',
          'A practiced plan everyone in the house has walked through',
        ],
      },
      {
        text: 'How well do you know your neighborhood — the people, the patterns, and who you could rely on?',
        options: [
          "I don't know my neighbors at all",
          'I recognize a few faces',
          "I know my immediate neighbors and what's normal on my street",
          'A trusted neighbor network that actively watches out for each other',
        ],
      },
    ],
  },
  {
    id: 'mobility',
    name: 'Mobility',
    questions: [
      {
        text: 'How much fuel is in your primary vehicle right now?',
        options: [
          'Near empty — I fill up when the light comes on',
          'Around a quarter tank',
          'I keep it above half as a rule',
          'Above half at all times, plus stored fuel at home',
        ],
      },
      {
        text: 'Does each person in your household have a packed 72-hour go-bag they could grab in under 5 minutes?',
        options: [
          'No go-bags',
          'A partial bag for some of us',
          'One shared bag covering the basics',
          'A complete, current bag per person, checked twice a year',
        ],
      },
      {
        text: 'If you had to evacuate your area today, do you know where you would go and how?',
        options: [
          'No destination and no route in mind',
          "A vague idea of where I'd head",
          'One planned route to a known destination',
          'Multiple mapped routes to a pre-arranged destination outside the area',
        ],
      },
    ],
  },
  {
    id: 'skills',
    name: 'Skills',
    questions: [
      {
        text: 'If someone in your home were badly injured and help was hours away, how prepared are you?',
        options: [
          'No first-aid kit or training',
          'A basic kit, no training',
          'A stocked kit and current CPR/first-aid training',
          'Trauma-level training (e.g. Stop the Bleed) plus a maintained kit',
        ],
      },
      {
        text: 'Without power or a phone, could you start a fire, cook a meal, and navigate to a point 5 miles away?',
        options: [
          'None of those',
          'One of the three',
          'Two of the three',
          'All three, comfortably',
        ],
      },
      {
        text: 'How often do you actually practice preparedness skills or run household drills?',
        options: [
          'Never',
          'Once, a long time ago',
          'About once a year',
          'Every few months, on a schedule',
        ],
      },
    ],
  },
]

export const QUESTIONS = CATEGORIES.flatMap((category, categoryIndex) =>
  category.questions.map((question, questionIndex) => ({
    ...question,
    categoryId: category.id,
    categoryName: category.name,
    categoryIndex,
    questionIndex,
  })),
)

export const TOTAL_QUESTIONS = QUESTIONS.length

export const TIERS = [
  {
    min: 0,
    max: 199,
    tier: 1,
    name: 'Fragile',
    description: 'A single bad week would hit hard. Start with water and food basics.',
  },
  {
    min: 200,
    max: 399,
    tier: 2,
    name: 'Exposed',
    description: 'You’d manage a short disruption, but the gaps would show fast.',
  },
  {
    min: 400,
    max: 599,
    tier: 3,
    name: 'Stable',
    description: 'Solid foundations. Closing your weakest gaps moves you up a tier.',
  },
  {
    min: 600,
    max: 799,
    tier: 4,
    name: 'Resilient',
    description: 'Prepared for most disruptions. Refine, restock, and practice.',
  },
  {
    min: 800,
    max: 1000,
    tier: 5,
    name: 'Defiant',
    description: 'Your household can stand on its own. Keep it sharp.',
  },
]

export function getTier(score) {
  return TIERS.find((t) => score >= t.min && score <= t.max) ?? TIERS[0]
}

// answers: array of option indices (0–3), one per question in QUESTIONS order.
// Category score = average of its 3 questions (0–100).
// Defiance Score = sum of the 8 category scores (0–800) scaled to /1000.
export function computeScores(answers) {
  const categoryScores = CATEGORIES.map((category, categoryIndex) => {
    const values = category.questions.map((_, questionIndex) => {
      const answer = answers[categoryIndex * 3 + questionIndex]
      return OPTION_SCORES[answer] ?? 0
    })
    const score = Math.round(values.reduce((a, b) => a + b, 0) / values.length)
    return { id: category.id, name: category.name, score }
  })
  const total = Math.round(
    (categoryScores.reduce((sum, c) => sum + c.score, 0) / 800) * 1000,
  )
  return { categoryScores, total: Math.min(total, 1000) }
}
