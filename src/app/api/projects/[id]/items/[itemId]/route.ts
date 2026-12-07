import { NextRequest, NextResponse } from 'next/server';
import { ProjectModel } from '@/lib/db/models/Project';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const { id, itemId } = await params;
    const pId = parseInt(id, 10);
    const iId = parseInt(itemId, 10);
    if (isNaN(pId) || isNaN(iId)) {
      return NextResponse.json({ success: false, error: 'Invalid ID' }, { status: 400 });
    }

    const body = await req.json();
    const item = await ProjectModel.updateItem(pId, iId, body);
    if (!item) {
      return NextResponse.json({ success: false, error: 'Item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: item });
  } catch (error: unknown) {
    const err = error as { message?: string; statusCode?: number };
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to update item' },
      { status: err?.statusCode || 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const { id, itemId } = await params;
    const pId = parseInt(id, 10);
    const iId = parseInt(itemId, 10);
    if (isNaN(pId) || isNaN(iId)) {
      return NextResponse.json({ success: false, error: 'Invalid ID' }, { status: 400 });
    }

    const deleted = await ProjectModel.deleteItem(pId, iId);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Item deleted' });
  } catch (error: unknown) {
    const err = error as { message?: string; statusCode?: number };
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to delete item' },
      { status: err?.statusCode || 500 }
    );
  }
}
