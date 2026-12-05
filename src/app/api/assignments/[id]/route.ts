import { NextRequest, NextResponse } from 'next/server'
import { AssignmentDetail, TransitionAssignmentInputSchema } from '@/lib/schemas'
import { getAssignmentById, updateAssignment } from '@/repo/assignments'

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const assignment = await getAssignmentById(id)

  if (!assignment) {
    return NextResponse.json(
      {
        ok: false as const,
        error: {
          code: 'ASSIGNMENT_NOT_FOUND',
          message: `Assignment '${id}' does not exist.`,
        },
      },
      { status: 404 }
    )
  }

  const envelope: {
    ok: true
    data: AssignmentDetail
    meta: { page: number; pageSize: number; total: number }
  } = {
    ok: true,
    data: assignment,
    meta: { page: 1, pageSize: 1, total: 1 },
  }

  return NextResponse.json(envelope, { status: 200 })
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json(
      {
        ok: false as const,
        error: {
          code: 'INVALID_JSON',
          message: 'Request body must be valid JSON.',
        },
      },
      { status: 400 }
    )
  }

  const parsed = TransitionAssignmentInputSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false as const,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid assignment update payload.',
          fields: parsed.error.flatten().fieldErrors,
        },
      },
      { status: 400 }
    )
  }

  const result = await updateAssignment(id, parsed.data)
  if (!result.ok) {
    return NextResponse.json(
      { ok: false as const, error: result.error },
      { status: result.status }
    )
  }

  const envelope: {
    ok: true
    data: AssignmentDetail
    meta: { page: number; pageSize: number; total: number }
  } = {
    ok: true,
    data: result.data,
    meta: { page: 1, pageSize: 1, total: 1 },
  }

  return NextResponse.json(envelope, { status: 200 })
}
