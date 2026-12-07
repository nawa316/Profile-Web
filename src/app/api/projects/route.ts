import { NextRequest, NextResponse } from 'next/server';
import { ProjectModel } from '@/lib/db/models/Project';

function getErrorResponse(error: unknown, fallback: string) {
  const err = error as { message?: string; statusCode?: number };
  return NextResponse.json(
    { success: false, error: err?.message || fallback },
    { status: err?.statusCode || 500 }
  );
}

export async function GET(req: NextRequest) {
  try {
    const status = req.nextUrl.searchParams.get('status') || undefined;
    const projects = await ProjectModel.findAll(status);
    return NextResponse.json({ success: true, data: projects });
  } catch (error: unknown) {
    return getErrorResponse(error, 'Failed to fetch projects');
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const detail = await ProjectModel.create(body);
    return NextResponse.json(
      { success: true, data: detail, message: 'Project created successfully' },
      { status: 201 }
    );
  } catch (error: unknown) {
    return getErrorResponse(error, 'Failed to create project');
  }
}
