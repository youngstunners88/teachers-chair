/**
 * Social Sharing API
 * Native Web Share + pre-filled links
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { platform, title, description, url, hashtags } = await req.json();
    
    let shareUrl = '';
    const encodedUrl = encodeURIComponent(url);
    const encodedText = encodeURIComponent(`${title}\n\n${description}`);
    const encodedHashtags = hashtags?.join(',') || 'education,teaching';
    
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}&hashtags=${encodedHashtags}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodedText}%20${encodedUrl}`;
        break;
      default:
        shareUrl = url;
    }
    
    return NextResponse.json({
      success: true,
      platform,
      shareUrl,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Share generation failed' },
      { status: 500 }
    );
  }
}
