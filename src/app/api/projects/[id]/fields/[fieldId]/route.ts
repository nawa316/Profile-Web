import { NextRequest, NextResponse } from 'next/server';
import { ProjectModel } from '@/lib/db/models/Project';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; fieldId: string }> }
) {
  try {
    const { id, fieldId } = await params;
    const pId = parseInt(id, 10);
    const fId = parseInt(fieldId, 10);
    if (isNaN(pId) || isNaN(fId)) {
      return NextResponse.json({ success: false, error: 'Invalid ID' }, { status: 400 });
    }

    const body = await req.json();
    const field = await ProjectModel.updateField(pId, fId, body);
    if (!field) {
      return NextResponse.json({ success: false, error: 'Field not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: field });
  } catch (error: unknown) {
    const err = error as { message?: string; statusCode?: number };
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to update field' },
      { status: err?.statusCode || 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; fieldId: string }> }
) {
  try {
    const { id, fieldId } = await params;
    const pId = parseInt(id, 10);
    const fId = parseInt(fieldId, 10);
    if (isNaN(pId) || isNaN(fId)) {
      return NextResponse.json({ success: false, error: 'Invalid ID' }, { status: 400 });
    }

    const deleted = await ProjectModel.deleteField(pId, fId);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Field not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Field deleted' });
  } catch (error: unknown) {
    const err = error as { message?: string; statusCode?: number };
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to delete field' },
      { status: err?.statusCode || 500 }
    );
  }
}
