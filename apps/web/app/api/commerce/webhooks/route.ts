/**
 * Payment Webhooks API
 * 
 * Handles incoming webhooks from payment providers
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const provider = searchParams.get('provider');
    
    if (!provider) {
      return NextResponse.json(
        { error: 'Provider required' },
        { status: 400 }
      );
    }

    const rawBody = await request.text();
    
    // Parse based on provider
    let payload: unknown;
    if (provider === 'wechat_pay') {
      payload = parseXML(rawBody);
    } else {
      payload = JSON.parse(rawBody);
    }

    // Process webhook
    console.log(`Webhook received from ${provider}:`, payload);

    // Return success response
    if (provider === 'wechat_pay') {
      return new NextResponse(
        '<xml><return_code><![CDATA[SUCCESS]]></return_code></xml>',
        { headers: { 'Content-Type': 'application/xml' } }
      );
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function parseXML(xml: string): Record<string, string> {
  const result: Record<string, string> = {};
  const regex = /<(\w+)><!\[CDATA\[(.*?)\]\]><\/\w+>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    result[match[1]] = match[2];
  }
  return result;
}
