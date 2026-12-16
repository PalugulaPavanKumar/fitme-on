import type { ProductExtractResponse, TryOnJob, SessionInfo } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

class ApiService {
  private sessionTokenKey = 'fitme_session_token';

  /**
   * Retrieves or initializes the guest session token.
   * Session tokens are cryptographically secure client-side tokens
   * paired with server-side ownership authorization.
   */
  public getSessionToken(): string {
    let token = localStorage.getItem(this.sessionTokenKey);
    if (!token) {
      token = this.generateToken();
      localStorage.setItem(this.sessionTokenKey, token);
    }
    return token;
  }

  public clearSession(): void {
    localStorage.removeItem(this.sessionTokenKey);
  }

  private generateToken(): string {
    const array = new Uint8Array(24);
    window.crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  private getHeaders(extraHeaders: Record<string, string> = {}): HeadersInit {
    return {
      'X-Session-Token': this.getSessionToken(),
      ...extraHeaders,
    };
  }

  /**
   * Initialize or verify guest session with the backend.
   */
  public async initSession(): Promise<SessionInfo> {
    const res = await fetch(`${API_BASE_URL}/api/session`, {
      method: 'POST',
      headers: this.getHeaders({ 'Content-Type': 'application/json' }),
    });

    if (!res.ok) {
      throw new Error(`Failed to initialize session: ${res.statusText}`);
    }

    const data: SessionInfo = await res.json();
    return data;
  }

  /**
   * SSRF-protected extraction of product image and title from a link.
   */
  public async extractProduct(url: string): Promise<ProductExtractResponse> {
    const res = await fetch(`${API_BASE_URL}/api/product/extract`, {
      method: 'POST',
      headers: this.getHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ url }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Failed to extract product image. Please upload a garment image manually.');
    }
    return data;
  }

  /**
   * Submit person image and garment (image file or URL) for virtual try-on.
   */
  public async submitTryOn(
    personFile: File,
    garmentFile: File | null,
    garmentUrl: string | null,
    consent: boolean
  ): Promise<TryOnJob> {
    if (!consent) {
      throw new Error('Explicit consent is required to process virtual try-on.');
    }

    const formData = new FormData();
    formData.append('person_image', personFile);
    formData.append('consent', 'true');

    if (garmentFile) {
      formData.append('garment_image', garmentFile);
    } else if (garmentUrl) {
      formData.append('garment_url', garmentUrl);
    } else {
      throw new Error('Please provide a garment image or product URL.');
    }

    const res = await fetch(`${API_BASE_URL}/api/try-on`, {
      method: 'POST',
      headers: {
        'X-Session-Token': this.getSessionToken(),
      },
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message =
        typeof data.detail === 'string'
          ? data.detail
          : data.detail?.message || data.message || 'Virtual try-on job creation failed.';
      const err = new Error(message) as any;
      err.setup_required = Boolean(data.setup_required || data.detail?.setup_required);
      err.provider = data.provider || data.detail?.provider;
      err.code = data.code;
      throw err;
    }
    return data;
  }

  /**
   * Get job progress and status.
   */
  public async getJobStatus(jobId: string): Promise<TryOnJob> {
    const res = await fetch(`${API_BASE_URL}/api/try-on/${jobId}`, {
      headers: this.getHeaders(),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Failed to fetch try-on job status.');
    }
    return data;
  }

  /**
   * Get result image URL with session token.
   */
  public getResultImageUrl(jobId: string): string {
    return `${API_BASE_URL}/api/try-on/${jobId}/result?token=${this.getSessionToken()}`;
  }

  /**
   * Delete a single try-on job and its temporary artifacts.
   */
  public async deleteJob(jobId: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/try-on/${jobId}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!res.ok && res.status !== 404) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.detail || 'Failed to delete job.');
    }
  }

  /**
   * Complete deletion: wipes all temporary uploads, results, and session records for this user.
   */
  public async purgeSession(): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/session`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!res.ok && res.status !== 404) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.detail || 'Failed to purge session files.');
    }
    this.clearSession();
  }

  /**
   * Check whether an AI virtual try-on provider is configured.
   */
  public async getProviderStatus(): Promise<{
    active_provider: string;
    is_configured: boolean;
    fashn_configured: boolean;
    replicate_configured: boolean;
  }> {
    const res = await fetch(`${API_BASE_URL}/api/config/provider`);
    if (!res.ok) {
      return { active_provider: 'fashn', is_configured: false, fashn_configured: false, replicate_configured: false };
    }
    return res.json();
  }

  /**
   * Save an AI provider key (Fashn.ai or Replicate) directly.
   */
  public async setProviderKey(provider: 'demo' | 'fashn' | 'replicate', apiKey: string = ''): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/config/provider`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, api_key: apiKey }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || 'Failed to update provider API key.');
    }
  }
}

export const api = new ApiService();
