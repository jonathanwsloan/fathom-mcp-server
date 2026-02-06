import type { FathomClient } from '../fathom-client.js';

export interface WebhookConfig {
  url: string;
  events: string[];
}

export interface WebhookResponse {
  id: string;
  url: string;
  events: string[];
  created_at: string;
}

export class WebhooksEndpoint {
  constructor(private client: FathomClient) {}

  async create(config: WebhookConfig): Promise<WebhookResponse> {
    return this.client.request<WebhookResponse>('POST', '/webhooks', { body: config });
  }

  async delete(webhookId: string): Promise<void> {
    await this.client.request<void>('DELETE', `/webhooks/${encodeURIComponent(webhookId)}`);
  }
}
