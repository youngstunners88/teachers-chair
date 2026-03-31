# WhatsApp Business Setup Guide

## Overview
This guide walks you through setting up WhatsApp Business API integration using @kapso/cli.

## Prerequisites

1. Meta Business Account
2. WhatsApp Business Account
3. Phone number for WhatsApp Business

## Setup Steps

### 1. Create Meta Business Account

1. Go to [business.facebook.com](https://business.facebook.com)
2. Click "Create Account"
3. Follow the verification process

### 2. Set Up WhatsApp Business

1. In Business Manager, go to "More Tools" → "WhatsApp Manager"
2. Click "Get Started" with WhatsApp Business Platform
3. Create a new WhatsApp Business Account
4. Add a phone number (must not be registered with WhatsApp)
5. Verify the phone number via SMS or voice call

### 3. Configure Kapso CLI

1. Get your API credentials from Meta:
   - Go to WhatsApp → API Setup
   - Copy the **Access Token**
   - Copy the **Phone Number ID**
   - Copy the **Business Account ID**

2. Create a `.env.local` file in `apps/web/`:

```env
# WhatsApp Business API (via Kapso)
NEXT_PUBLIC_WHATSAPP_API_KEY=your_access_token_here
NEXT_PUBLIC_WHATSAPP_PHONE_ID=your_phone_number_id_here
NEXT_PUBLIC_WHATSAPP_BUSINESS_ID=your_business_account_id_here
```

### 4. Create Message Templates

Templates must be pre-approved by Meta. Create these in WhatsApp Manager:

1. **lesson_reminder**
   - Category: Utility
   - Language: English
   - Content: "Hi {{1}}, this is a reminder that {{2}} class is scheduled for {{3}}."

2. **homework_due**
   - Category: Utility
   - Language: English
   - Content: "Reminder: {{1}} homework is due on {{2}}."

3. **payment_reminder**
   - Category: Utility
   - Language: English
   - Content: "Hi, this is a friendly reminder that payment of R{{1}} is due by {{2}}."

4. **announcement**
   - Category: Marketing
   - Language: English
   - Content: "📢 Announcement: {{1}}"

5. **attendance_alert**
   - Category: Utility
   - Language: English
   - Content: "Hi, {{1}} was absent from class on {{2}}. Please contact us if you have any concerns."

### 5. Configure Webhook (Optional)

For receiving messages and delivery status:

1. Go to WhatsApp → Configuration
2. Set webhook URL: `https://yourdomain.com/api/whatsapp/webhook`
3. Set verify token (random string)
4. Subscribe to events: `messages`, `message_status`

### 6. Test Integration

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Go to `/community/whatsapp`

3. Test single message:
   - Enter phone number (with country code)
   - Select a template
   - Fill in parameters
   - Click "Send Message"

4. Test broadcast:
   - Select multiple contacts
   - Choose template
   - Click "Broadcast"

## Rate Limits

- **Messages per second**: 20
- **Daily limit**: 1000 messages (increases with usage)
- **Batch size**: 50 (handled automatically)

## Pricing (Meta)

| Conversation Type | Price (approx) |
|------------------|----------------|
| User-initiated | Free |
| Business-initiated (Utility) | ~$0.005-0.02 |
| Business-initiated (Marketing) | ~$0.01-0.05 |

## Troubleshooting

### "Invalid API Key"
- Check that your access token is correct
- Ensure token hasn't expired
- Generate a new token if needed

### "Phone number not registered"
- Verify the phone number is registered in WhatsApp Business
- Check the Phone Number ID is correct

### "Template not found"
- Templates must be approved by Meta before use
- Check template name matches exactly (case-sensitive)
- Ensure template language matches

### Messages not sending offline
- Check that Week 1 (Offline) is implemented
- Verify IndexedDB is working
- Check browser console for errors

## Next Steps

1. Replace mock contacts with real parent database
2. Add message history view
3. Implement two-way messaging (webhook)
4. Add media message support (images, documents)

## Support

- Kapso Documentation: [docs.kapso.io](https://docs.kapso.io)
- Meta WhatsApp Docs: [developers.facebook.com/docs/whatsapp](https://developers.facebook.com/docs/whatsapp)
