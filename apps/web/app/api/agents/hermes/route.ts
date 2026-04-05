import { NextRequest, NextResponse } from 'next/server';
import { AgentCanister, AgentError } from '@/lib/icp/agent-client';

/**
 * POST /api/agents/hermes
 * Send a message to Hermes agent
 */
export async function POST(req: NextRequest) {
  try {
    const { sessionId, message } = await req.json();

    // Validate input
    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    if (message.length > 10000) {
      return NextResponse.json(
        { error: 'Message too long (max 10000 characters)' },
        { status: 400 }
      );
    }

    // Get or create session if not provided
    let activeSessionId = sessionId;
    if (!activeSessionId) {
      try {
        const canister = await AgentCanister.create();
        activeSessionId = await canister.getOrCreateSession('hermes');
      } catch (error) {
        if (error instanceof AgentError && error.code === 'Unauthorized') {
          return NextResponse.json(
            { error: 'Authentication required' },
            { status: 401 }
          );
        }
        throw error;
      }
    }

    // Send message to canister
    try {
      const canister = await AgentCanister.create();
      const response = await canister.chat('hermes', {
        sessionId: activeSessionId,
        message,
        tools: ['markitdown', 'paddleocr'],
      });

      return NextResponse.json({
        success: true,
        sessionId: response.sessionId,
        reply: response.reply,
        metadata: response.metadata,
        toolCalls: response.toolCalls,
      });
    } catch (error) {
      if (error instanceof AgentError) {
        switch (error.code) {
          case 'RateLimited':
            return NextResponse.json(
              { error: error.message },
              { status: 429 }
            );
          case 'Unauthorized':
            return NextResponse.json(
              { error: 'Authentication required' },
              { status: 401 }
            );
          case 'SessionNotFound':
            return NextResponse.json(
              { error: 'Session expired. Please start a new conversation.' },
              { status: 404 }
            );
          case 'AIProcessingFailed':
            return NextResponse.json(
              { error: 'AI processing failed. Please try again.' },
              { status: 503 }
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
    console.error('Hermes API Error:', error);
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/agents/hermes
 * Get Hermes agent configuration
 */
export async function GET() {
  try {
    const canister = AgentCanister.createAnonymous();
    const config = await canister.getAgentConfig('hermes');

    if (!config) {
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      );
    }

    // Return safe config (without system prompt)
    return NextResponse.json({
      agentId: config.agentId,
      name: config.name,
      description: config.description,
      availableTools: config.availableTools,
    });
  } catch (error) {
    console.error('Get agent config error:', error);
    return NextResponse.json(
      { error: 'Failed to load agent configuration' },
      { status: 500 }
    );
  }
}
