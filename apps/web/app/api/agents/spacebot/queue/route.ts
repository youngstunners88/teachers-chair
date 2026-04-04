import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const teacherId = searchParams.get('teacherId') || 'anonymous';

    // Mock build queue for now
    return NextResponse.json({
      success: true,
      teacherId,
      sessionId: `spacebot-${teacherId}-${Date.now()}`,
      queue: [
        {
          id: 'req-1',
          title: 'Class attendance tracker',
          status: 'done',
          updatedAt: '2 days ago',
        },
        {
          id: 'req-2',
          title: 'Quiz auto-grader',
          status: 'in-progress',
          updatedAt: '5 hours ago',
        },
      ],
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get build queue' },
      { status: 500 }
    );
  }
}
