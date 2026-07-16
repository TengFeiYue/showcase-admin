import request from './request'
import type { UploadResult } from '@/types'

// =============================================================================
// Upload API (server-driven variant — for cases where you don't need progress)
// =============================================================================

/**
 * Upload a file via the configured axios instance.
 *
 * Prefer `uploadFile()` from `@/utils` for client-side validation + progress.
 * This is a thinner wrapper useful when you already validated the file elsewhere.
 */
export function upload(formData: FormData): Promise<{ data: UploadResult }> {
  return request.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }) as any
}
