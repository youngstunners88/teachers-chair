import { NextRequest, NextResponse } from 'next/server';
import { AgentCanister, AgentError } from '@/lib/icp/agent-client';

/**
 * GET /api/agents/hermes/session
 * Get or create a session for the authenticated user
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const teacherId = searchParams.get('teacherId');

    if (!teacherId) {
      return NextResponse.json(
        { error: 'Teacher ID is required' },
        { status: 400 }
      );
    }

    // Get or create session from canister
    try {
      const canister = await AgentCanister.create();
      const sessionId = await canister.getOrCreateSession('hermes');

      return NextResponse.json({
        sessionId,
        agentId: 'hermes',
        teacherId,
        createdAt: Date.now(),
      });
    } catch (error) {
      if (error instanceof AgentError) {
        switch (error.code) {
          case 'Unauthorized':
            return NextResponse.json(
              { error: 'Authentication required' },
              { status: 401 }
            );
          default:
            return NextResponse.json(
              { error: error.message },
              { status: 500 }
            );
        }
      }
      throw error;
    }
  } catch (error) {
    console.error('Session API Error:', error);
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/agents/hermes/session
 * Create a new session explicitly
 */
export async function POST(req: NextRequest) {
  try {
    const { teacherId, context } = await req.json();

    if (!teacherId) {
      return NextResponse.json(
        { error: 'Teacher ID is required' },
        { status: 400 }
      );
    }

    try {
      const canister = await AgentCanister.create();
      const sessionId = await canister.getOrCreateSession('hermes');

      return NextResponse.json({
        sessionId,
        agentId: 'hermes',
        teacherId,
        context: context || {},
        createdAt: Date.now(),
      });
    } catch (error) {
      if (error instanceof AgentError && error.code === 'Unauthorized') {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        );
      }
      throw error;
    }
  } catch (error) {
    console.error('Create Session API Error:', error);
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
