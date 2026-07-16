// ========== Product ==========

export interface ProductTranslation {
  locale: string
  name: string
  description: string
}

export interface ProductListItem {
  id: number
  sku: string
  name: string
  price: number
  category: string
  thumbnail: string
  imageUrls: string[]
  model3dUrl: string | null
  isActive: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
  has3D: boolean
}

export interface ProductDetail {
  id: number
  sku: string
  price: number
  category: string
  imageUrls: string[]
  videoUrl: string | null
  model3dUrl: string | null
  isActive: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
  translations: ProductTranslation[]
}

export interface ProductFormData {
  sku: string
  price: number
  category: string
  imageUrls: string[]
  videoUrl: string | null
  model3dUrl: string | null
  isActive: boolean
  sortOrder: number
  translations: ProductTranslation[]
}

// ========== Contact ==========

export interface ContactSubmission {
  id: number
  name: string
  email: string
  subject: string
  message: string
  isRead: boolean
  createdAt: string
}

// ========== Dashboard ==========

export interface DashboardStats {
  totalProducts: number
  activeProducts: number
  inactiveProducts: number
  totalContacts: number
  unreadContacts: number
}

// ========== Buyer Logos ==========

export interface BuyerLogo {
  id: number
  name: string
  logoUrl: string
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface BuyerLogoFormData {
  name: string
  logoUrl: string
  sortOrder: number
  isActive: boolean
}

// ========== Factory Images ==========

export interface FactoryImage {
  id: number
  imageUrl: string
  altKey: string
  titleKey: string
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface FactoryImageFormData {
  imageUrl: string
  altKey: string
  titleKey: string
  sortOrder: number
  isActive: boolean
}

// ========== Brand ==========

export interface Brand {
  id: number
  code: string
  name: string
  logoUrl: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface BrandFormData {
  code: string
  name: string
  logoUrl?: string
  isActive: boolean
}

// ========== Brand SEO ==========

export interface BrandSeoItem {
  locale: string
  page: string
  metaTitle: string
  metaKeywords: string
  metaDescription: string
}

export interface BrandSeoData {
  [locale: string]: {
    [page: string]: {
      metaTitle: string
      metaKeywords: string
      metaDescription: string
    }
  }
}

// ========== Common ==========

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: PaginationMeta
  filters?: {
    categories: string[]
  }
}

export interface ApiResponse<T> {
  data: T
  message?: string
}

// ========== File Upload ==========

export interface UploadResult {
  url: string
  fileName: string
  fileSize: number
  category: string
}

// ========== Common ==========

export const SUPPORTED_LOCALES = ['en', 'zh', 'ar', 'vi'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const LOCALE_LABELS: Record<string, string> = {
  en: 'English',
  zh: '中文',
  ar: 'العربية',
  vi: 'Tiếng Việt',
}
