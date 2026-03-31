// lib/whatsapp/kapso-client.ts
// WhatsApp Business API client using @kapso/cli

import { offlineDB } from '@/lib/offline/offline-db';

// ==================== TYPES ====================

export interface KapsoConfig {
  apiKey: string;
  phoneNumberId: string;
  businessAccountId: string;
  webhookSecret?: string;
  baseUrl?: string;
}

export interface WhatsAppTemplate {
  name: string;
  language: {
    code: string;
  };
  components: Array<{
    type: 'header' | 'body' | 'footer' | 'button';
    parameters: Array<{
      type: 'text' | 'currency' | 'date_time' | 'image' | 'document' | 'video';
      text?: string;
      currency?: {
        fallback_value: string;
        code: string;
        amount_1000: number;
      };
      date_time?: {
        fallback_value: string;
      };
      image?: { link: string };
      document?: { link: string; filename: string };
      video?: { link: string };
    }>;
  }>;
}

export interface SendMessageOptions {
  to: string;
  template?: WhatsAppTemplate;
  text?: string;
  media?: {
    type: 'image' | 'document' | 'video' | 'audio';
    url: string;
    caption?: string;
    filename?: string;
  };
}

export interface MessageResponse {
  messaging_product: 'whatsapp';
  contacts: Array<{ input: string; wa_id: string }>;
  messages: Array<{ id: string }>;
}

// ==================== KAPSO CLIENT ====================

export class KapsoWhatsAppClient {
  private config: KapsoConfig;
  private baseUrl: string;

  constructor(config: KapsoConfig) {
    this.config = {
      baseUrl: 'https://graph.facebook.com/v18.0',
      ...config,
    };
    this.baseUrl = this.config.baseUrl!;
  }

  // ==================== MESSAGE SENDING ====================

  async sendMessage(options: SendMessageOptions): Promise<MessageResponse> {
    const payload = this.buildMessagePayload(options);

    const response = await fetch(
      `${this.baseUrl}/${this.config.phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new KapsoError(
        error.error?.message || 'Failed to send message',
        error.error?.code,
        error.error?.type
      );
    }

    return response.json();
  }

  private buildMessagePayload(options: SendMessageOptions): any {
    const base = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: this.formatPhoneNumber(options.to),
    };

    if (options.template) {
      return {
        ...base,
        type: 'template',
        template: options.template,
      };
    }

    if (options.text) {
      return {
        ...base,
        type: 'text',
        text: { body: options.text },
      };
    }

    if (options.media) {
      return {
        ...base,
        type: options.media.type,
        [options.media.type]: {
          link: options.media.url,
          ...(options.media.caption && { caption: options.media.caption }),
          ...(options.media.filename && { filename: options.media.filename }),
        },
      };
    }

    throw new Error('Must provide template, text, or media');
  }

  // ==================== TEMPLATES ====================

  async getTemplates(): Promise<Array<{
    name: string;
    language: string;
    status: string;
    category: string;
    components: any[];
  }>> {
    const response = await fetch(
      `${this.baseUrl}/${this.config.businessAccountId}/message_templates`,
      {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch templates');
    }

    const data = await response.json();
    return data.data || [];
  }

  // ==================== BROADCASTING ====================

  async broadcast(params: {
    recipients: string[];
    templateName: string;
    language?: string;
    parameters?: Record<string, string>;
    batchSize?: number;
    delayMs?: number;
  }): Promise<{
    sent: number;
    failed: number;
    results: Array<{ phone: string; success: boolean; messageId?: string; error?: string }>;
  }> {
    const {
      recipients,
      templateName,
      language = 'en',
      parameters = {},
      batchSize = 50,
      delayMs = 1000
    } = params;

    const results: Array<{ phone: string; success: boolean; messageId?: string; error?: string }> = [];

    // Process in batches to avoid rate limits
    for (let i = 0; i < recipients.length; i += batchSize) {
      const batch = recipients.slice(i, i + batchSize);

      const batchResults = await Promise.all(
        batch.map(async (phone) => {
          try {
            // Queue in offline DB first
            const messageId = crypto.randomUUID();
            await offlineDB.saveMessage({
              id: messageId,
              teacherId: 'current-teacher',
              recipientPhone: phone,
              templateName,
              parameters,
              status: 'pending',
              createdAt: Date.now(),
            });

            // Try to send immediately if online
            if (navigator.onLine) {
              const response = await this.sendMessage({
                to: phone,
                template: this.buildTemplate(templateName, language, parameters),
              });

              await offlineDB.updateMessageStatus(messageId, 'sent');

              return {
                phone,
                success: true,
                messageId: response.messages[0]?.id,
              };
            } else {
              // Will be sent when back online
              return {
                phone,
                success: true,
                messageId: messageId,
              };
            }
          } catch (error) {
            return {
              phone,
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error',
            };
          }
        })
      );

      results.push(...batchResults);

      // Delay between batches
      if (i + batchSize < recipients.length) {
        await this.delay(delayMs);
      }
    }

    return {
      sent: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      results,
    };
  }

  // ==================== UTILITY METHODS ====================

  private formatPhoneNumber(phone: string): string {
    // Remove non-digits
    let cleaned = phone.replace(/\D/g, '');

    // Ensure it starts with country code
    if (!cleaned.startsWith('1') && !cleaned.startsWith('7')) {
      // Assume South African if no country code
      if (cleaned.startsWith('0')) {
        cleaned = '27' + cleaned.slice(1);
      }
    }

    return cleaned;
  }

  private buildTemplate(
    name: string,
    language: string,
    parameters: Record<string, string>
  ): WhatsAppTemplate {
    return {
      name,
      language: { code: language },
      components: [
        {
          type: 'body',
          parameters: Object.entries(parameters).map(([_, value]) => ({
            type: 'text',
            text: value,
          })),
        },
      ],
    } as WhatsAppTemplate;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ==================== ERROR CLASS ====================

class KapsoError extends Error {
  code?: number;
  type?: string;

  constructor(message: string, code?: number, type?: string) {
    super(message);
    this.name = 'KapsoError';
    this.code = code;
    this.type = type;
  }
}
