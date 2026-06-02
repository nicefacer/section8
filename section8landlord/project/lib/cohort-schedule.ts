// Cohort start dates: 20th of Jan, Mar, May, Jul, Sep, Nov — repeating every year.
// Admission opens the moment the previous cohort kicks off, and closes on the 19th.
// This module computes all dynamic dates for whichever cohort is next.

const COHORT_MONTHS = [0, 2, 4, 6, 8, 10] // Jan Mar May Jul Sep Nov (0-indexed)

const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]
const SHORT_MONTHS = [
  'Jan','Feb','Mar','Apr','May','Jun',
  'Jul','Aug','Sep','Oct','Nov','Dec',
]
const DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

function ordinal(n: number): string {
  if (n >= 11 && n <= 13) return `${n}th`
  switch (n % 10) {
    case 1: return `${n}st`
    case 2: return `${n}nd`
    case 3: return `${n}rd`
    default: return `${n}th`
  }
}

// Returns the first Thursday of a given month
function firstThursdayOf(year: number, month: number): Date {
  const d = new Date(year, month, 1)
  const offset = (4 - d.getDay() + 7) % 7 // 4 = Thursday
  return new Date(year, month, 1 + offset)
}

export interface CohortScheduleItem {
  date: Date
  label: string     // "Aug 6, 2026"
  fullLabel: string // "August 6th, 2026"
  topic: string     // "Q&A - Market Selection"
}

export interface CohortCalendarItem {
  date: Date
  label: string            // "July 1st, 2026 • 8:00 PM ET"
  title: string
  type: 'LIVE' | 'MILESTONE'
}

export interface CohortInfo {
  cohortStart: Date
  cohortMonthName: string     // "July"
  cohortShortMonth: string    // "Jul"
  cohortYear: number          // 2026
  cohortStartLabel: string    // "July 20th, 2026"
  cohortStartShort: string    // "July 20th"
  cohortKickoffLabel: string  // "Sunday, July 20th @ 12pm EST"
  nextCohortMonthName: string // "September"
  nextCohortStartLabel: string // "September 20th"
  qaSchedule: CohortScheduleItem[]
  calendarItems: CohortCalendarItem[]
  nextQALabel: string  // "August 6th, 2026 • 7:00 PM ET"
  scheduleTitle: string // "Jul - Nov 2026"
  enrollLabel: string   // "JOIN JULY COHORT"
}

export function getCohortInfo(now = new Date()): CohortInfo {
  // Find the first cohort start date strictly after now
  let cohortStart: Date | null = null

  outer: for (let yearOffset = 0; yearOffset <= 1; yearOffset++) {
    const y = now.getFullYear() + yearOffset
    for (const month of COHORT_MONTHS) {
      const candidate = new Date(y, month, 20, 0, 0, 0, 0)
      if (candidate > now) {
        cohortStart = candidate
        break outer
      }
    }
  }

  if (!cohortStart) throw new Error('Cannot compute next cohort start date')

  const cohortYear = cohortStart.getFullYear()
  const cohortMonth = cohortStart.getMonth()
  const cohortMonthIdx = COHORT_MONTHS.indexOf(cohortMonth)

  // Next cohort after this one
  const nextIdx = (cohortMonthIdx + 1) % 6
  const nextCohortYear = nextIdx === 0 ? cohortYear + 1 : cohortYear
  const nextCohortMonth = COHORT_MONTHS[nextIdx]

  // Q&A sessions: first Thursday of each of the 4 months after kickoff
  const qaTopics = ['Market Selection', 'Deal Analysis', 'Tenant Screening', 'Property Management']
  const qaSchedule: CohortScheduleItem[] = qaTopics.map((topic, i) => {
    const rawMonth = cohortMonth + i + 1
    const m = rawMonth % 12
    const y = cohortYear + Math.floor(rawMonth / 12)
    const date = firstThursdayOf(y, m)
    return {
      date,
      label: `${SHORT_MONTHS[m]} ${date.getDate()}, ${y}`,
      fullLabel: `${MONTH_NAMES[m]} ${ordinal(date.getDate())}, ${y}`,
      topic: `Q&A - ${topic}`,
    }
  })

  // Live implementation calendar: 1st, 8th, 15th, 22nd of cohort start month
  const calendarDefs: Array<{ day: number; title: string; type: 'LIVE' | 'MILESTONE' }> = [
    { day: 1,  title: 'Week 1: Deal Analysis Workshop',       type: 'LIVE' },
    { day: 8,  title: 'Week 2: HUD Paperwork Deep Dive',      type: 'LIVE' },
    { day: 15, title: 'Week 3: Property Submission Deadline', type: 'MILESTONE' },
    { day: 22, title: 'Week 4: Group Deal Review Session',    type: 'LIVE' },
  ]
  const calendarItems: CohortCalendarItem[] = calendarDefs.map(def => ({
    date: new Date(cohortYear, cohortMonth, def.day),
    label: def.type === 'MILESTONE'
      ? `${MONTH_NAMES[cohortMonth]} ${ordinal(def.day)}, ${cohortYear}`
      : `${MONTH_NAMES[cohortMonth]} ${ordinal(def.day)}, ${cohortYear} • 8:00 PM ET`,
    title: def.title,
    type: def.type,
  }))

  // Schedule period: cohort month through 4 months later
  const endRawMonth = cohortMonth + 4
  const endMonth = endRawMonth % 12
  const endYear = cohortYear + Math.floor(endRawMonth / 12)

  return {
    cohortStart,
    cohortMonthName: MONTH_NAMES[cohortMonth],
    cohortShortMonth: SHORT_MONTHS[cohortMonth],
    cohortYear,
    cohortStartLabel: `${MONTH_NAMES[cohortMonth]} ${ordinal(20)}, ${cohortYear}`,
    cohortStartShort: `${MONTH_NAMES[cohortMonth]} 20th`,
    cohortKickoffLabel: `${DAY_NAMES[cohortStart.getDay()]}, ${MONTH_NAMES[cohortMonth]} 20th @ 12pm EST`,
    nextCohortMonthName: MONTH_NAMES[nextCohortMonth],
    nextCohortStartLabel: `${MONTH_NAMES[nextCohortMonth]} 20th`,
    qaSchedule,
    calendarItems,
    nextQALabel: `${qaSchedule[0].fullLabel} • 7:00 PM ET`,
    scheduleTitle: `${SHORT_MONTHS[cohortMonth]} - ${SHORT_MONTHS[endMonth]} ${endYear}`,
    enrollLabel: `JOIN ${MONTH_NAMES[cohortMonth].toUpperCase()} COHORT`,
  }
}
