import { NextRequest, NextResponse } from 'next/server';
import { ProjectModel } from '@/lib/db/models/Project';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string; commentId: string }> }
) {
  try {
    const { commentId } = await params;
    const cId = parseInt(commentId, 10);
    if (isNaN(cId)) {
      return NextResponse.json({ success: false, error: 'Invalid comment ID' }, { status: 400 });
    }

    const body = await req.json();
    const comment = await ProjectModel.updateComment(cId, body.body);
    if (!comment) {
      return NextResponse.json({ success: false, error: 'Comment not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: comment });
  } catch (error: unknown) {
    const err = error as { message?: string; statusCode?: number };
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to update comment' },
      { status: err?.statusCode || 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string; commentId: string }> }
) {
  try {
    const { commentId } = await params;
    const cId = parseInt(commentId, 10);
    if (isNaN(cId)) {
      return NextResponse.json({ success: false, error: 'Invalid comment ID' }, { status: 400 });
    }

    const deleted = await ProjectModel.deleteComment(cId);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Comment not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Comment deleted' });
  } catch (error: unknown) {
    const err = error as { message?: string; statusCode?: number };
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to delete comment' },
      { status: err?.statusCode || 500 }
    );
  }
}
