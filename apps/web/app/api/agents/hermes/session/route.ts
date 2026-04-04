import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const teacherId = searchParams.get('teacherId') || 'anonymous';

    return NextResponse.json({
      success: true,
      teacherId,
      sessionId: `hermes-${teacherId}-${Date.now()}`,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get session' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const teacherId = body.teacherId || 'anonymous';

    return NextResponse.json({
      success: true,
      teacherId,
      sessionId: `hermes-${teacherId}-${Date.now()}`,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}
