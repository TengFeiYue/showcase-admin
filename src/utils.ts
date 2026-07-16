import { ElMessage } from 'element-plus'

// =============================================================================
// Supported file types & constraints
// =============================================================================

export const FILE_CATEGORIES = {
  image: {
    label: '图片',
    extensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp'],
    mimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'image/bmp'],
    maxSize: 10 * 1024 * 1024, // 10 MB
  },
  video: {
    label: '视频',
    extensions: ['.mp4', '.webm', '.mov', '.avi'],
    mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'],
    maxSize: 100 * 1024 * 1024, // 100 MB
  },
  pdf: {
    label: 'PDF',
    extensions: ['.pdf'],
    mimeTypes: ['application/pdf'],
    maxSize: 20 * 1024 * 1024, // 20 MB
  },
  excel: {
    label: 'Excel',
    extensions: ['.xls', '.xlsx', '.csv'],
    mimeTypes: [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv',
    ],
    maxSize: 20 * 1024 * 1024, // 20 MB
  },
  word: {
    label: 'Word',
    extensions: ['.doc', '.docx'],
    mimeTypes: [
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    maxSize: 20 * 1024 * 1024, // 20 MB
  },
} as const

export type FileCategory = keyof typeof FILE_CATEGORIES

// Flatten all allowed extensions (lowercase) for quick lookup
export const ALL_ALLOWED_EXTENSIONS: string[] = Object.values(FILE_CATEGORIES).flatMap((c) =>
  c.extensions.map((e) => e.toLowerCase()),
)

// Flatten all allowed MIME types
export const ALL_ALLOWED_MIME_TYPES: string[] = Object.values(FILE_CATEGORIES).flatMap((c) =>
  c.mimeTypes.map((m) => m.toLowerCase()),
)

// =============================================================================
// Upload options
// =============================================================================

export interface UploadOptions {
  /** Restrict to a single category, or omit to allow all supported types */
  category?: FileCategory
  /** Override max file size (bytes). Falls back to the category default. */
  maxSize?: number
  /** Callback for upload progress (0-100) */
  onProgress?: (percent: number) => void
}

// =============================================================================
// Upload result
// =============================================================================

export interface UploadResult {
  /** Accessible URL of the uploaded file */
  url: string
  /** Original file name */
  fileName: string
  /** File size in bytes */
  fileSize: number
  /** Detected file category */
  category: string
}

// =============================================================================
// Validation helpers
// =============================================================================

/** Derive the category from a file name / MIME */
export function detectCategory(file: File): FileCategory | null {
  const ext = '.' + file.name.split('.').pop()?.toLowerCase()
  for (const [key, cat] of Object.entries(FILE_CATEGORIES)) {
    if ((cat.extensions as readonly string[]).includes(ext)) return key as FileCategory
  }
  // Fallback: try MIME
  const mime = file.type.toLowerCase()
  for (const [key, cat] of Object.entries(FILE_CATEGORIES)) {
    if ((cat.mimeTypes as readonly string[]).includes(mime)) return key as FileCategory
  }
  return null
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

/**
 * Validate a file client-side before uploading.
 * Returns an error message string, or `null` if validation passes.
 */
export function validateFile(file: File, options?: UploadOptions): string | null {
  // --- category / extension check ---
  if (options?.category) {
    const cat = FILE_CATEGORIES[options.category]
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!(cat.extensions as readonly string[]).includes(ext)) {
      return `仅支持 ${cat.label} 格式：${cat.extensions.join('、')}`
    }
  } else {
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!ALL_ALLOWED_EXTENSIONS.includes(ext)) {
      return `不支持的文件格式，允许的类型：${ALL_ALLOWED_EXTENSIONS.join('、')}`
    }
  }

  // --- size check ---
  const maxSize = options?.maxSize ?? FILE_CATEGORIES[options?.category ?? 'image'].maxSize
  if (file.size > maxSize) {
    return `文件大小不能超过 ${formatSize(maxSize)}，当前文件大小为 ${formatSize(file.size)}`
  }

  return null
}

// =============================================================================
// Core upload function
// =============================================================================

/**
 * Upload a file to the server.
 *
 * @example
 * ```ts
 * // Upload any supported file type
 * const result = await uploadFile(file, { onProgress: (p) => console.log(p) })
 * console.log(result.url) // "https://example.com/uploads/images/abc123.jpg"
 *
 * // Restrict to images only
 * const result = await uploadFile(file, { category: 'image' })
 *
 * // Override max size
 * const result = await uploadFile(file, { category: 'video', maxSize: 200 * 1024 * 1024 })
 * ```
 */
export async function uploadFile(file: File, options?: UploadOptions): Promise<UploadResult> {
  // --- 1. Validate ---
  const error = validateFile(file, options)
  if (error) {
    ElMessage.error(error)
    return Promise.reject(new Error(error))
  }

  // --- 2. Build FormData ---
  const formData = new FormData()
  formData.append('file', file)
  if (options?.category) {
    formData.append('category', options.category)
  }

  // --- 3. Upload via XHR (supports progress reporting) ---
  return new Promise<UploadResult>((resolve, reject) => {
    uploadWithProgress(formData, options?.onProgress)
      .then((data: UploadResult) => {
        ElMessage.success('文件上传成功')
        resolve(data)
      })
      .catch((err: Error) => {
        const msg = err.message || '文件上传失败'
        ElMessage.error(msg)
        reject(err)
      })
  })
}

// =============================================================================
// Internal: upload with progress support
// =============================================================================

function uploadWithProgress(formData: FormData, onProgress?: (p: number) => void): Promise<UploadResult> {
  const token = localStorage.getItem('admin_token')

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()

    xhr.open('POST', '/api/admin/upload')

    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    }

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        const percent = Math.round((e.loaded / e.total) * 100)
        onProgress(percent)
      }
    })

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const body = JSON.parse(xhr.responseText)
          resolve(body.data as UploadResult)
        } catch {
          reject(new Error('解析响应失败'))
        }
      } else if (xhr.status === 401) {
        localStorage.removeItem('admin_token')
        localStorage.removeItem('admin_username')
        window.location.href = '/login'
        reject(new Error('未授权，请重新登录'))
      } else {
        let msg = '上传失败'
        try {
          const body = JSON.parse(xhr.responseText)
          msg = body.error || body.message || msg
        } catch { /* ignore */ }
        reject(new Error(msg))
      }
    })

    xhr.addEventListener('error', () => reject(new Error('网络错误，上传失败')))
    xhr.addEventListener('abort', () => reject(new Error('上传已取消')))

    xhr.send(formData)
  })
}

// =============================================================================
// Convenience: batch upload
// =============================================================================

/**
 * Upload multiple files concurrently.
 * Returns an array of results (same order as input). Individual failures
 * are captured as Error objects so the whole batch doesn't fail on one file.
 */
export async function uploadFiles(
  files: File[],
  options?: UploadOptions,
): Promise<(UploadResult | Error)[]> {
  const results = await Promise.allSettled(
    files.map((file) => uploadFile(file, options)),
  )
  return results.map((r) => (r.status === 'fulfilled' ? r.value : new Error(r.reason?.message ?? '上传失败')))
}
