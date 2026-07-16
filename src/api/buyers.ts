import request from './request'
import type { BuyerLogo, BuyerLogoFormData, PaginatedResponse, ApiResponse } from '@/types'

export interface BuyerQueryParams {
  page?: number
  limit?: number
  isActive?: boolean | ''
  search?: string
}

// List buyer logos
export function getBuyers(params?: BuyerQueryParams): Promise<PaginatedResponse<BuyerLogo>> {
  return request.get('/buyers', { params }) as any
}

// Get single buyer logo
export function getBuyer(id: number): Promise<ApiResponse<BuyerLogo>> {
  return request.get(`/buyers/${id}`) as any
}

// Create buyer logo
export function createBuyer(data: BuyerLogoFormData): Promise<ApiResponse<{ id: number }>> {
  return request.post('/buyers', data) as any
}

// Update buyer logo
export function updateBuyer(id: number, data: BuyerLogoFormData): Promise<ApiResponse<null>> {
  return request.put(`/buyers/${id}`, data) as any
}

// Delete buyer logo (hard delete)
export function deleteBuyer(id: number): Promise<ApiResponse<null>> {
  return request.delete(`/buyers/${id}`) as any
}

// Toggle active status
export function toggleBuyerActive(id: number): Promise<ApiResponse<null>> {
  return request.patch(`/buyers/${id}/toggle-active`) as any
}
