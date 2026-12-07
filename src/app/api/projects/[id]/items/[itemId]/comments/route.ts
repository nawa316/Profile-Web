import { NextRequest, NextResponse } from 'next/server';
import { ProjectModel } from '@/lib/db/models/Project';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const { itemId } = await params;
    const iId = parseInt(itemId, 10);
    if (isNaN(iId)) {
      return NextResponse.json({ success: false, error: 'Invalid item ID' }, { status: 400 });
    }

    const comments = await ProjectModel.getComments(iId);
    return NextResponse.json({ success: true, data: comments });
  } catch (error: unknown) {
    const err = error as { message?: string; statusCode?: number };
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to fetch comments' },
      { status: err?.statusCode || 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const { itemId } = await params;
    const iId = parseInt(itemId, 10);
    if (isNaN(iId)) {
      return NextResponse.json({ success: false, error: 'Invalid item ID' }, { status: 400 });
    }

    const body = await req.json();
    const comment = await ProjectModel.createComment(iId, body.body, body.author || 'Admin');
    return NextResponse.json({ success: true, data: comment }, { status: 201 });
  } catch (error: unknown) {
    const err = error as { message?: string; statusCode?: number };
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to create comment' },
      { status: err?.statusCode || 500 }
    );
  }
}
