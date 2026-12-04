import type { Metadata } from 'next'
import Section8Tracker from '../../section8housetracker'

export const metadata: Metadata = {
  title: 'section 8 voucher application online(TN,PA,CA,MD,NC and More) tracker',
  description: 'Find and track Section 8 voucher applications across multiple states including Tennessee, Pennsylvania, California, Maryland, North Carolina and more.',
}

export default function Section8TrackerPage() {
  return <Section8Tracker />
}
