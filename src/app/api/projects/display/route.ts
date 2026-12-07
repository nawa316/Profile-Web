import { NextRequest, NextResponse } from 'next/server';
import { ProjectModel } from '@/lib/db/models/Project';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * Read-only endpoint for 24/7 screensaver / tablet displays.
 * Returns tasks grouped into todo (belum dikerjakan), in_progress (sedang dikerjakan),
 * and done (sudah selesai), enriched with project information.
 *
 * Optional query params:
 * - project_id: single ID or comma-separated IDs (e.g. ?project_id=1,2)
 * - include_closed_projects: 'true' to also include closed projects
 * - limit: max items per bucket (e.g. ?limit=20)
 */
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const rawProjectIds = sp.get('project_id');
    const includeClosedProjects = sp.get('include_closed_projects') === 'true';
    const rawLimit = sp.get('limit');

    let projectIds: number[] | undefined;
    if (rawProjectIds) {
      const parsed = rawProjectIds
        .split(',')
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => !isNaN(n));
      if (parsed.length > 0) projectIds = parsed;
    }

    const limit = rawLimit ? parseInt(rawLimit, 10) : undefined;

    const feed = await ProjectModel.getDisplayFeed({
      projectIds,
      includeClosedProjects,
      limit: limit && !isNaN(limit) && limit > 0 ? limit : undefined,
    });

    return NextResponse.json(
      { success: true, ...feed },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (error: unknown) {
    const err = error as { message?: string; statusCode?: number };
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to load display feed' },
      { status: err?.statusCode || 500, headers: CORS_HEADERS }
    );
  }
}
