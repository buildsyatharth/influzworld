import { AssignmentDetail } from '@/lib/schemas'

export type StoredAssignment = Omit<AssignmentDetail, 'escrow'>

export const assignmentsStore: StoredAssignment[] = [
{
id: 'asgn_indore_001',
campaignTitle: 'Monsoon Skincare Reel Series',
brandName: 'VanaBotanics Naturals',
creatorHandle: '@ananya.indore',
editorHandle: '@rohan.cuts',
city: 'Indore',
language: 'Hindi + Hinglish',
budgetInr: 15000,
stage: 'EDITING_IN_PROGRESS',
videoVersion: 'V1',
slaDeadlineIst: '07 Dec 2026, 07:30 PM IST',
reviews: [],
updatedAtIst: '05 Dec 2026, 07:30 PM IST',
},
{
id: 'asgn_blr_002',
campaignTitle: 'Desk Setup Ergonomics Launch',
brandName: 'KoraWork Studio',
creatorHandle: '@vikram.techblr',
editorHandle: '@meera.frames',
city: 'Bengaluru',
language: 'English + Hinglish',
budgetInr: 25000,
stage: 'IN_REVIEW',
videoVersion: 'V2',
slaDeadlineIst: '06 Dec 2026, 04:00 PM IST',
reviews: [
  {
    id: 'rev_001',
    timestampSec: 14,
    authorRole: 'BRAND',
    comment: 'Hook text thoda aur bold rakho at 0:14, product shot looks crisp.',
    createdAtIst: '05 Dec 2026, 05:15 PM IST',
  },
],
updatedAtIst: '05 Dec 2026, 05:15 PM IST',
},
]
