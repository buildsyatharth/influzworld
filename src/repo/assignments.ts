import {
AssignmentDetail,
AssignmentStage,
EscrowSplit,
ReviewNote,
TransitionAssignmentInput,
} from '@/lib/schemas'
import { assignmentsStore, StoredAssignment } from '@/data/assignments'

const ALLOWED_TRANSITIONS: Record<AssignmentStage, AssignmentStage[]> = {
FUNDED_IN_ESCROW: ['RAW_UPLOADED'],
RAW_UPLOADED: ['EDITING_IN_PROGRESS'],
EDITING_IN_PROGRESS: ['IN_REVIEW'],
IN_REVIEW: ['REVISION_REQUESTED', 'APPROVED_RELEASED'],
REVISION_REQUESTED: ['IN_REVIEW'],
APPROVED_RELEASED: [],
}

function formatInr(amount: number): string {
return `?${amount.toLocaleString('en-IN')}`
}

function formatIst(date: Date): string {
return (
new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
}).format(date) + ' IST'
)
}

export function computeEscrowSplit(
totalBudgetInr: number,
status: 'LOCKED' | 'RELEASED'
): EscrowSplit {
const creatorPayoutInr = Math.round(totalBudgetInr * 0.6)
const editorPayoutInr = Math.round(totalBudgetInr * 0.2)
const platformFeeInr = totalBudgetInr - creatorPayoutInr - editorPayoutInr

return {
status,
totalBudgetInr,
creatorPayoutInr,
editorPayoutInr,
platformFeeInr,
formattedTotal: formatInr(totalBudgetInr),
formattedCreator: formatInr(creatorPayoutInr),
formattedEditor: formatInr(editorPayoutInr),
formattedPlatform: formatInr(platformFeeInr),
}
}

function hydrateAssignment(item: StoredAssignment): AssignmentDetail {
return {
...item,
escrow: computeEscrowSplit(
  item.budgetInr,
  item.stage === 'APPROVED_RELEASED' ? 'RELEASED' : 'LOCKED'
),
}
}

export async function getAssignmentById(id: string): Promise<AssignmentDetail | null> {
const found = assignmentsStore.find((a) => a.id === id)
return found ? hydrateAssignment(found) : null
}

export async function updateAssignment(
id: string,
input: TransitionAssignmentInput
): Promise<
| { ok: true; status: 200; data: AssignmentDetail }
| { ok: false; status: 400 | 404; error: { code: string; message: string } }
> {
const index = assignmentsStore.findIndex((a) => a.id === id)
if (index === -1) {
return {
  ok: false,
  status: 404,
  error: {
    code: 'ASSIGNMENT_NOT_FOUND',
    message: `Assignment '${id}' does not exist.`,
  },
}
}

const current = assignmentsStore[index]
const nextStage = input.nextStage ?? current.stage

if (input.nextStage && input.nextStage !== current.stage) {
const allowed = ALLOWED_TRANSITIONS[current.stage] ?? []
if (!allowed.includes(input.nextStage)) {
  return {
    ok: false,
    status: 400,
    error: {
      code: 'INVALID_STAGE_TRANSITION',
      message: `Cannot transition from ${current.stage} to ${input.nextStage}. Allowed: ${
        allowed.join(', ') || 'none'
      }`,
    },
  }
}
}

const now = new Date()
const nowIst = formatIst(now)

const slaDeadlineIst =
input.nextStage === 'EDITING_IN_PROGRESS'
  ? formatIst(new Date(now.getTime() + 48 * 60 * 60 * 1000))
  : current.slaDeadlineIst

const reviews: ReviewNote[] = [...current.reviews]
if (input.timestampNote) {
reviews.push({
  id: `rev_${Date.now()}`,
  timestampSec: input.timestampNote.timestampSec,
  authorRole: input.timestampNote.authorRole,
  comment: input.timestampNote.comment,
  createdAtIst: nowIst,
})
}

const updated: StoredAssignment = {
...current,
stage: nextStage,
videoVersion: input.videoVersion ?? current.videoVersion,
slaDeadlineIst,
reviews,
updatedAtIst: nowIst,
}

assignmentsStore[index] = updated

return {
ok: true,
status: 200,
data: hydrateAssignment(updated),
}
}

export interface ListAssignmentsFilters {
  stage?: AssignmentStage
  creatorHandle?: string
  editorHandle?: string
  page?: number
  pageSize?: number
}

export async function listAssignments(filters: ListAssignmentsFilters = {}): Promise<{
  items: AssignmentDetail[]
  meta: { page: number; pageSize: number; total: number }
}> {
  const page = Math.max(1, filters.page ?? 1)
  const pageSize = Math.min(50, Math.max(1, filters.pageSize ?? 20))

  const filtered = assignmentsStore.filter((item) => {
    if (filters.stage && item.stage !== filters.stage) return false
    if (
      filters.creatorHandle &&
      item.creatorHandle.toLowerCase() !== filters.creatorHandle.toLowerCase()
    ) {
      return false
    }
    if (
      filters.editorHandle &&
      item.editorHandle.toLowerCase() !== filters.editorHandle.toLowerCase()
    ) {
      return false
    }
    return true
  })

  const total = filtered.length
  const start = (page - 1) * pageSize
  const items = filtered.slice(start, start + pageSize).map(hydrateAssignment)

  return {
    items,
    meta: { page, pageSize, total },
  }
}
