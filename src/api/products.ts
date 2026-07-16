import request from './request'
import type {
  ProductListItem,
  ProductDetail,
  ProductFormData,
  PaginatedResponse,
  ApiResponse,
} from '@/types'

export interface ProductQueryParams {
  locale?: string
  category?: string
  page?: number
  limit?: number
  sort?: string
  search?: string
  isActive?: boolean | ''
}

// List products
export function getProducts(params: ProductQueryParams): Promise<PaginatedResponse<ProductListItem>> {
  return request.get('/products', { params }) as any
}

// Get product detail
export function getProduct(id: number): Promise<ApiResponse<ProductDetail>> {
  return request.get(`/products/${id}`) as any
}

// Create product
export function createProduct(data: ProductFormData): Promise<ApiResponse<{ id: number }>> {
  return request.post('/products', data) as any
}

// Update product
export function updateProduct(id: number, data: ProductFormData): Promise<ApiResponse<null>> {
  return request.put(`/products/${id}`, data) as any
}

// Delete product (soft-delete)
export function deleteProduct(id: number): Promise<ApiResponse<null>> {
  return request.delete(`/products/${id}`) as any
}

// Toggle product active status
export function toggleProductActive(id: number): Promise<ApiResponse<null>> {
  return request.patch(`/products/${id}/toggle-active`) as any
}
