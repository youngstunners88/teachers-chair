/**
 * Live Class Session API - ClassIn + Paricall
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const config = await req.json();
    
    const sessionId = `session-${Date.now()}`;
    const baseUrl = config.provider === 'paricall' 
      ? 'https://paricall.org' 
      : 'https://classin.com';
    
    return NextResponse.json({
      success: true,
      provider: config.provider,
      sessionId,
      joinUrl: `${baseUrl}/join/${sessionId}`,
      shareableLink: `${baseUrl}/join/${sessionId}`,
      settings: config.settings,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}
