import { NextRequest, NextResponse } from 'next/server';
import { ProjectModel } from '@/lib/db/models/Project';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; viewId: string }> }
) {
  try {
    const { id, viewId } = await params;
    const pId = parseInt(id, 10);
    const vId = parseInt(viewId, 10);
    if (isNaN(pId) || isNaN(vId)) {
      return NextResponse.json({ success: false, error: 'Invalid ID' }, { status: 400 });
    }

    const body = await req.json();
    const view = await ProjectModel.updateView(pId, vId, body);
    if (!view) {
      return NextResponse.json({ success: false, error: 'View not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: view });
  } catch (error: unknown) {
    const err = error as { message?: string; statusCode?: number };
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to update view' },
      { status: err?.statusCode || 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; viewId: string }> }
) {
  try {
    const { id, viewId } = await params;
    const pId = parseInt(id, 10);
    const vId = parseInt(viewId, 10);
    if (isNaN(pId) || isNaN(vId)) {
      return NextResponse.json({ success: false, error: 'Invalid ID' }, { status: 400 });
    }

    const deleted = await ProjectModel.deleteView(pId, vId);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'View not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'View deleted' });
  } catch (error: unknown) {
    const err = error as { message?: string; statusCode?: number };
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to delete view' },
      { status: err?.statusCode || 500 }
    );
  }
}
