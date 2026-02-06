import type { AuthProvider } from '../types/auth.types.js';

export class ApiKeyProvider implements AuthProvider {
  constructor(private apiKey: string) {}

  async getAuthHeaders(): Promise<Record<string, string>> {
    return { 'X-Api-Key': this.apiKey };
  }

  isAuthenticated(): boolean {
    return !!this.apiKey;
  }
}
