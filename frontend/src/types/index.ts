export interface SessionInfo {
  session_id: string;
  created_at: string;
  expires_at: string;
}

export interface ProductExtractRequest {
  url: string;
}

export interface ProductExtractResponse {
  success: boolean;
  url: string;
  title: string | null;
  image_url: string | null;
  brand?: string | null;
  error?: string | null;
}

export type TryOnJobStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'expired';

export interface TryOnJob {
  job_id: string;
  status: TryOnJobStatus;
  progress: number; // 0 to 100
  message: string;
  result_image_url?: string | null;
  created_at: string;
  expires_at: string;
  error?: string | null;
}

export interface ApiErrorResponse {
  detail: string;
  code?: string;
  setup_required?: boolean;
}
