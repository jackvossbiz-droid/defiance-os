// Learn tab content: short lessons, one per category plus a starter.
// Each lesson = a few slides + one quick-check quiz question.
// Add or edit lessons here — the UI renders whatever is in this array.
export const LESSONS = [
  {
    id: 'basics',
    categoryId: null, // starter lesson, shown featured
    title: 'Readiness 101: The 72-Hour Rule',
    minutes: 3,
    slides: [
      {
        h: 'Help takes time to arrive',
        p: 'After a major disaster, emergency services are overwhelmed. FEMA and the Red Cross both advise households to be able to cover their own basic needs — water, food, warmth, information — for at least 72 hours.',
      },
      {
        h: 'Readiness comes in layers',
        p: 'You are the first layer: your supplies, your skills, your plan. Neighbors are the second. Official services are the third. The stronger your first layer, the less any single failure can hurt you.',
      },
      {
        h: 'Cover the boring basics first',
        p: 'The highest-value moves are unglamorous: stored water, shelf-stable food, a way to charge your phone, cash in small bills, and copies of your documents. Gear you never practice with counts for little.',
      },
      {
        h: 'Your score is a to-do list',
        p: 'Your Defiance Score isn’t a grade — it’s a map. The weakest category on your results page is almost always the cheapest place to gain points. Fix the floor, not the ceiling.',
      },
    ],
    quiz: {
      q: 'How long should your household be able to cover its own basic needs after a major disaster?',
      options: ['12 hours', 'At least 72 hours', 'One month'],
      answer: 1,
      why: 'Emergency services are typically overwhelmed for the first days of a major event — 72 hours of self-sufficiency is the standard minimum.',
    },
  },
  {
    id: 'food',
    categoryId: 'food',
    title: 'Build a Two-Week Pantry',
    minutes: 3,
    slides: [
      {
        h: 'Store what you already eat',
        p: 'The simplest method is copy-canning: every grocery trip, buy one extra of a shelf-stable item you already use — rice, beans, canned vegetables, peanut butter, pasta. No special “survival food” required.',
      },
      {
        h: 'Rotate: first in, first out',
        p: 'New cans go to the back of the shelf, oldest to the front, and the oldest get eaten in normal meals. A stockpile you rotate never expires; one you ignore is a pile of future trash.',
      },
      {
        h: 'Think calories, then variety',
        p: 'A rough target is 2,000 calories per person per day. Staples deliver the calories; canned meats, fats, spices, and coffee deliver morale — which matters more than people expect by day four.',
      },
      {
        h: 'Don’t forget the opener',
        p: 'A manual can opener, a camp stove or grill to cook without power, and a written inventory taped inside the pantry door turn a stack of cans into an actual food plan.',
      },
    ],
    quiz: {
      q: 'What is “copy-canning”?',
      options: [
        'Buying survival food in bulk once a year',
        'Buying one extra of items you already eat, every trip',
        'Canning your own vegetables at home',
      ],
      answer: 1,
      why: 'Copy-canning builds a pantry of food you actually eat and rotate — cheap, gradual, and nothing goes to waste.',
    },
  },
  {
    id: 'water',
    categoryId: 'water',
    title: 'Water: The First Priority',
    minutes: 3,
    slides: [
      {
        h: 'One gallon, per person, per day',
        p: 'That’s the planning number for drinking and basic hygiene. A family of four needs 12 gallons just to cover 72 hours — more in heat, for kids, or for anyone ill.',
      },
      {
        h: 'Storage is cheap insurance',
        p: 'Store-bought bottled water keeps for years unopened. Food-grade jugs and stackable water bricks scale up cheaply. Keep containers cool, dark, and off concrete floors.',
      },
      {
        h: 'The treatment ladder',
        p: 'When stored water runs out: filter it (removes bacteria and protozoa), boil it (one minute at a rolling boil), or chemically treat it (unscented bleach, 8 drops per gallon, wait 30 minutes). A gravity filter plus a chemical backup covers nearly everything.',
      },
      {
        h: 'Scout your sources now',
        p: 'Walk your neighborhood and note creeks, ponds, and springs within carrying distance. Your water heater also holds 30–50 gallons of usable water — know how to drain it before you need to.',
      },
    ],
    quiz: {
      q: 'How much water should you plan per person, per day?',
      options: ['One liter', 'One gallon', 'Five gallons'],
      answer: 1,
      why: 'One gallon per person per day covers drinking plus minimal hygiene — the standard used by FEMA and the Red Cross.',
    },
  },
  {
    id: 'energy',
    categoryId: 'energy',
    title: 'Surviving a Grid-Down Week',
    minutes: 3,
    slides: [
      {
        h: 'Triage what actually needs power',
        p: 'In an outage, three things matter: information (phone, radio), food safety (fridge and freezer), and temperature (heating or cooling one room). Everything else can wait.',
      },
      {
        h: 'Match the tool to the job',
        p: 'Power banks keep phones alive for days and cost little. A power station runs lights, CPAP, and a fridge in bursts. A generator or solar-plus-battery setup runs a household — but only with fuel or sun.',
      },
      {
        h: 'Heat one room, not the house',
        p: 'Pick the smallest insulated room, close it off, and concentrate people, blankets, and any safe backup heat source there. Never run generators, grills, or propane heaters indoors — carbon monoxide kills quietly.',
      },
      {
        h: 'Fuel is a rotation, not a stash',
        p: 'Gasoline goes stale in months without stabilizer; propane keeps indefinitely. Store fuel outside living spaces, label it with dates, and run it through your car or grill on a schedule.',
      },
    ],
    quiz: {
      q: 'Where is it safe to run a generator?',
      options: [
        'In the garage with the door open',
        'Outdoors, well away from windows and doors',
        'In the basement near a vent',
      ],
      answer: 1,
      why: 'Carbon monoxide from generators kills people every year — outdoors only, far from any opening into the house.',
    },
  },
  {
    id: 'comms',
    categoryId: 'comms',
    title: 'When the Phones Die',
    minutes: 3,
    slides: [
      {
        h: 'Texts beat calls in a crisis',
        p: 'Overloaded cell networks drop calls first. Short text messages queue and squeeze through congestion, and they drain far less battery. Agree with your household: in an emergency, text first.',
      },
      {
        h: 'Pick an out-of-area contact',
        p: 'Local lines jam while long-distance often works. Choose one relative or friend in another region as the check-in hub everyone reports to. Write the number down — memorized or on paper, not just in a phone.',
      },
      {
        h: 'Radios don’t need a network',
        p: 'A pair of GMRS or FRS radios keeps a household connected within a couple of miles with no infrastructure at all. A hand-crank NOAA weather radio receives official alerts when everything else is dark.',
      },
      {
        h: 'A plan in your head isn’t a plan',
        p: 'Write it down: meeting places (near home and out of the neighborhood), the out-of-area contact, and radio channels. Put a copy in every go-bag, wallet, and backpack.',
      },
    ],
    quiz: {
      q: 'Why choose an out-of-area emergency contact?',
      options: [
        'They can drive over to help',
        'Long-distance lines often work when local ones jam',
        'It’s required by FEMA',
      ],
      answer: 1,
      why: 'Disasters overload local networks; routing family check-ins through someone outside the affected area is far more reliable.',
    },
  },
  {
    id: 'finance',
    categoryId: 'finance',
    title: 'The Cash Layer',
    minutes: 3,
    slides: [
      {
        h: 'Cards fail before cash does',
        p: 'Power cuts, network outages, and cyber incidents all take card readers and ATMs down together. In a regional outage, cash is often the only money that works — and stores may not make change.',
      },
      {
        h: 'Small bills, boring hiding spot',
        p: 'A few hundred dollars in fives, tens, and twenties covers fuel, food, and a night’s lodging. Keep it somewhere fire-resistant and unremarkable — not the sock drawer, not discussed outside the household.',
      },
      {
        h: 'The emergency fund is the real armor',
        p: 'Most household disasters are financial: a job loss, a transmission, a medical bill. Three months of essential expenses in a savings account absorbs shocks that no amount of gear can.',
      },
      {
        h: 'Build a grab-and-go document folder',
        p: 'Copies of IDs, insurance policies, deed or lease, vehicle titles, medical lists, and key contacts — one physical folder you can grab in seconds, plus an encrypted digital copy.',
      },
    ],
    quiz: {
      q: 'Why keep emergency cash in small bills?',
      options: [
        'Large bills expire faster',
        'Stores may be unable to make change during outages',
        'Banks recommend it for insurance',
      ],
      answer: 1,
      why: 'When registers are down, a $100 bill for a $12 purchase often means paying $100 — small denominations spend at face value.',
    },
  },
  {
    id: 'security',
    categoryId: 'security',
    title: 'Harden the Easy Stuff',
    minutes: 3,
    slides: [
      {
        h: 'Burglars pick soft targets',
        p: 'Most break-ins go through a door — often an unlocked one. Consistent locking habits beat expensive gadgets. Security is about being a harder target than the next house, not being a fortress.',
      },
      {
        h: 'Upgrade the weakest inch',
        p: 'A standard strike plate is held by half-inch screws in soft trim. A $15 reinforced strike plate with 3-inch screws anchored into the stud makes a kicked door hold many times longer.',
      },
      {
        h: 'Light and sight',
        p: 'Motion lighting at entries, trimmed shrubs near windows, and visible cameras (or even camera housings) push opportunists elsewhere. Criminals need darkness and cover; deny both cheaply.',
      },
      {
        h: 'A plan everyone knows',
        p: 'Decide now: where household members go, who calls 911, and a code word that means “move.” Walk it through once with everyone at home — a two-minute drill removes the freeze.',
      },
    ],
    quiz: {
      q: 'What is the cheapest high-impact door upgrade?',
      options: [
        'A smart lock with an app',
        'A reinforced strike plate with 3-inch screws',
        'A steel security door',
      ],
      answer: 1,
      why: 'The strike plate is where kicked doors fail; longer screws into the stud multiply resistance for about $15.',
    },
  },
  {
    id: 'mobility',
    categoryId: 'mobility',
    title: 'The 5-Minute Evacuation',
    minutes: 3,
    slides: [
      {
        h: 'Pack the bag before the siren',
        p: 'A 72-hour go-bag per person: water, snacks, a change of clothes, medications, chargers, cash, copies of documents, and comfort items for kids. Staged by the door or in the car.',
      },
      {
        h: 'Live by the half-tank rule',
        p: 'Evacuations create fuel lines within hours. If you refill whenever the gauge hits half, you always have 150+ miles of range banked — enough to clear most regional emergencies without stopping.',
      },
      {
        h: 'Know two ways out',
        p: 'Main routes clog first. Map a primary and a backup route out of your area — including one that avoids highways — and actually drive them once so they’re familiar under stress.',
      },
      {
        h: 'Pick the destination now',
        p: 'Arrange in advance where you’d go: a relative, a friend, a specific town. A known destination turns an evacuation from a panicked scramble into a long drive.',
      },
    ],
    quiz: {
      q: 'What does the half-tank rule guarantee?',
      options: [
        'Better fuel economy',
        '150+ miles of range without needing a gas station',
        'Lower insurance premiums',
      ],
      answer: 1,
      why: 'Refueling at half keeps enough range banked to clear a regional emergency even when stations are mobbed or dark.',
    },
  },
  {
    id: 'skills',
    categoryId: 'skills',
    title: 'Skills Beat Stuff',
    minutes: 3,
    slides: [
      {
        h: 'Gear fails; skills don’t',
        p: 'Equipment breaks, gets lost, or sits in a closet. Training is weightless, always with you, and works with improvised materials. Every category of readiness has a skill under the gear.',
      },
      {
        h: 'First aid is the highest-value skill',
        p: 'You are far more likely to face a bad cut, a burn, or a cardiac event than any disaster. A CPR/first-aid class takes an afternoon; a Stop the Bleed course takes an hour. Take both.',
      },
      {
        h: 'The off-grid trio',
        p: 'Start a fire, cook a meal without power, and navigate without a phone. Practice each once and you’ll keep it for life — a campout in the backyard covers all three in one weekend.',
      },
      {
        h: 'Schedule the practice',
        p: 'Skills decay. Put a recurring reminder every three months: rotate pantry stock, charge the power bank, test the radios, run the 2 a.m. drill. Fifteen minutes a quarter keeps the whole system alive.',
      },
    ],
    quiz: {
      q: 'Which emergency are you statistically most likely to face?',
      options: [
        'A medical emergency at home',
        'A chemical spill',
        'An earthquake',
      ],
      answer: 0,
      why: 'Everyday medical events vastly outnumber disasters — which is why first-aid training is the highest-value preparedness skill.',
    },
  },
]

export function getLesson(id) {
  return LESSONS.find((l) => l.id === id)
}
