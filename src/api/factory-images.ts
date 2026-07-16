import request from './request'
import type { FactoryImage, FactoryImageFormData, PaginatedResponse, ApiResponse } from '@/types'

export interface FactoryImageQueryParams {
  page?: number
  limit?: number
  isActive?: boolean | ''
}

// List factory images
export function getFactoryImages(params?: FactoryImageQueryParams): Promise<PaginatedResponse<FactoryImage>> {
  return request.get('/factory-images', { params }) as any
}

// Get single factory image
export function getFactoryImage(id: number): Promise<ApiResponse<FactoryImage>> {
  return request.get(`/factory-images/${id}`) as any
}

// Create factory image
export function createFactoryImage(data: FactoryImageFormData): Promise<ApiResponse<{ id: number }>> {
  return request.post('/factory-images', data) as any
}

// Update factory image
export function updateFactoryImage(id: number, data: FactoryImageFormData): Promise<ApiResponse<null>> {
  return request.put(`/factory-images/${id}`, data) as any
}

// Delete factory image
export function deleteFactoryImage(id: number): Promise<ApiResponse<null>> {
  return request.delete(`/factory-images/${id}`) as any
}

// Toggle active status
export function toggleFactoryImageActive(id: number): Promise<ApiResponse<null>> {
  return request.patch(`/factory-images/${id}/toggle-active`) as any
}
