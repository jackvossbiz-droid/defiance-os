// One recommended product per category, shown for the user's 2 weakest
// categories on the results screen.
//
// TO SWAP IN REAL AFFILIATE LINKS: replace the `href: '#'` values below with
// your affiliate URLs. Nothing else needs to change — names, benefits, and
// score gains are plain strings you can edit freely.
export const PRODUCTS = [
  {
    categoryId: 'food',
    name: '30-Day Emergency Food Kit',
    benefit: 'A month of shelf-stable meals for one person, 25-year shelf life.',
    gain: '+45 pts',
    href: '#',
  },
  {
    categoryId: 'water',
    name: 'Gravity Water Filter System',
    benefit: 'Filters 2+ gallons a day from any fresh source — no power needed.',
    gain: '+40 pts',
    href: '#',
  },
  {
    categoryId: 'energy',
    name: 'Portable Power Station + Solar Panel',
    benefit: 'Keeps phones, lights, and a fridge running through multi-day outages.',
    gain: '+40 pts',
    href: '#',
  },
  {
    categoryId: 'comms',
    name: 'GMRS Two-Way Radio Pair',
    benefit: 'Reach your household within miles when cell networks are down.',
    gain: '+35 pts',
    href: '#',
  },
  {
    categoryId: 'finance',
    name: 'Fireproof Document Safe',
    benefit: 'Keeps cash and critical documents protected and grab-ready.',
    gain: '+30 pts',
    href: '#',
  },
  {
    categoryId: 'security',
    name: 'Door Reinforcement Kit',
    benefit: 'Upgrades strike plates and hinges so doors resist forced entry.',
    gain: '+35 pts',
    href: '#',
  },
  {
    categoryId: 'mobility',
    name: '72-Hour Go-Bag (Pre-Built)',
    benefit: 'A complete grab-and-go kit per person, packed and ready in minutes.',
    gain: '+40 pts',
    href: '#',
  },
  {
    categoryId: 'skills',
    name: 'Trauma First-Aid Kit + Course',
    benefit: 'Stop-the-bleed supplies with training to use them under pressure.',
    gain: '+35 pts',
    href: '#',
  },
]

export function getProductForCategory(categoryId) {
  return PRODUCTS.find((p) => p.categoryId === categoryId)
}
