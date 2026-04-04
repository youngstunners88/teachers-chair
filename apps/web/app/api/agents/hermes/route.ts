import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { sessionId, message } = await req.json();

    // Mock response for now
    return NextResponse.json({
      success: true,
      sessionId,
      reply: "I'm working on your lesson plan...",
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}
