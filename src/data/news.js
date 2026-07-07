// News tab ("The Briefing"): a curated, hand-updated feed.
//
// HOW TO UPDATE: edit this array and redeploy — newest items first.
// Each item: tag (a category id from questions.js, or 'general'),
// title, source, date, a 1–2 sentence summary, a "why it matters"
// line tying it to readiness, and the article URL.
//
// LATER: to make this self-updating, replace this static array with a
// build-time fetch from RSS feeds (e.g. NOAA, NIFC, your own CMS) —
// keeping the same item shape means the UI needs no changes.
export const BRIEFING_UPDATED = 'July 7, 2026'

export const NEWS_ITEMS = [
  {
    id: 'wildfire-july',
    tag: 'mobility',
    title: 'Wildfire activity escalates across the West',
    source: 'National Interagency Fire Center',
    date: 'July 2026',
    summary:
      'Firefighters are working 35 large fires nationwide, with 274 new fires reported in a single day and over 3.3 million acres burned so far this year. Evacuations are in place in three geographic areas.',
    why: 'Evacuation orders can come with minutes of notice — a packed go-bag and a known route are what make them survivable.',
    href: 'https://www.nifc.gov/fire-information/nfn',
  },
  {
    id: 'doe-grid-orders',
    tag: 'energy',
    title: 'DOE issues emergency orders to shore up Mid-Atlantic grid ahead of heat',
    source: 'U.S. Department of Energy',
    date: 'Summer 2026',
    summary:
      'The Department of Energy issued two emergency orders to reduce blackout risk in the Mid-Atlantic as forecasted heat drives record-breaking peak electricity demand.',
    why: 'Heat waves are when grids fail. A charged power bank and a plan to cool one room cover the most likely outage of the year.',
    href: 'https://www.energy.gov/articles/energy-secretary-secures-mid-atlantic-grid-ahead-period-hot-weather',
  },
  {
    id: 'nerc-summer',
    tag: 'energy',
    title: 'Grid watchdog: blackout risks remain for parts of North America this summer',
    source: 'NERC 2026 Summer Reliability Assessment',
    date: 'May 2026',
    summary:
      'New generation eases summer strain overall, but NERC flags elevated blackout risk in areas including the Pacific Northwest and New England as demand from data centers and electrification keeps climbing.',
    why: 'Rolling outages are becoming a normal summer event, not a freak one. Backup power is now a baseline category, not a luxury.',
    href: 'https://www.electric.coop/nerc-generation-growth-will-ease-summer-strain-blackout-risks-remain-in-some-areas',
  },
  {
    id: 'noaa-hurricane',
    tag: 'general',
    title: 'NOAA predicts below-normal 2026 Atlantic hurricane season',
    source: 'NOAA',
    date: 'May 2026',
    summary:
      'NOAA forecasts 8–14 named storms with 3–6 hurricanes as El Niño develops. Forecasters stress that it only takes one landfall to make it a bad season for your household.',
    why: '“Below normal” is a statistic, not a promise. Water storage and an evacuation plan cost the same in a quiet year — and pay off in the loud one.',
    href: 'https://www.noaa.gov/news-release/noaa-predicts-below-normal-2026-atlantic-hurricane-season',
  },
  {
    id: 'bankrate-savings',
    tag: 'finance',
    title: 'Median emergency fund drops to $5,000 — and 40% of Americans have none',
    source: 'Bankrate Emergency Savings Report',
    date: '2026',
    summary:
      'The median emergency fund balance has halved from last year, more than two in five Americans couldn’t cover a $1,000 emergency from savings, and a third couldn’t cover one month of expenses.',
    why: 'The most common disaster is financial. Three months of expenses in savings protects you from more emergencies than any gear can.',
    href: 'https://www.bankrate.com/banking/savings/emergency-savings-report/',
  },
  {
    id: 'icc-wildfire-resilience',
    tag: 'security',
    title: 'Building codes group: wildfire resilience can’t wait for “fire season”',
    source: 'International Code Council',
    date: '2026',
    summary:
      'This year’s fire activity is a warning light, the ICC argues: home hardening — defensible space, ember-resistant vents, ignition-resistant materials — needs to happen year-round, not when smoke is visible.',
    why: 'Hardening your home is the security category most people skip. Defensible space is free and takes a weekend.',
    href: 'https://www.iccsafe.org/building-safety-journal/bsj-dives/2026s-fire-season-is-a-warning-light-building-wildfire-resilience-beyond-fire-season/',
  },
]
