import { NextRequest, NextResponse } from 'next/server'
import { AssignmentDetail, AssignmentStageSchema } from '@/lib/schemas'
import { listAssignments } from '@/repo/assignments'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const rawStage = searchParams.get('stage')
  const creatorHandle = searchParams.get('creatorHandle') ?? undefined
  const editorHandle = searchParams.get('editorHandle') ?? undefined
  const page = Number(searchParams.get('page') ?? '1')
  const pageSize = Number(searchParams.get('pageSize') ?? '20')

  if (Number.isNaN(page) || Number.isNaN(pageSize) || page < 1 || pageSize < 1) {
    return NextResponse.json(
      {
        ok: false as const,
        error: {
          code: 'INVALID_PAGINATION',
          message: 'Query params page and pageSize must be positive integers.',
        },
      },
      { status: 400 }
    )
  }

  let stage: ReturnType<typeof AssignmentStageSchema.parse> | undefined
  if (rawStage) {
    const parsedStage = AssignmentStageSchema.safeParse(rawStage)
    if (!parsedStage.success) {
      return NextResponse.json(
        {
          ok: false as const,
          error: {
            code: 'INVALID_STAGE_FILTER',
            message: `Unsupported stage filter '${rawStage}'.`,
          },
        },
        { status: 400 }
      )
    }
    stage = parsedStage.data
  }

  const { items, meta } = await listAssignments({
    stage,
    creatorHandle,
    editorHandle,
    page,
    pageSize,
  })

  const envelope: {
    ok: true
    data: AssignmentDetail[]
    meta: { page: number; pageSize: number; total: number }
  } = {
    ok: true,
    data: items,
    meta,
  }

  return NextResponse.json(envelope, { status: 200 })
}
