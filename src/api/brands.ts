import request from './request'
import type { Brand, BrandFormData, BrandSeoData, BrandSeoItem, ApiResponse } from '@/types'

export function getBrands(params?: { isActive?: boolean }): Promise<{ data: Brand[] }> {
  return request.get('/brands', { params }) as any
}

export function getBrand(id: number): Promise<ApiResponse<Brand>> {
  return request.get(`/brands/${id}`) as any
}

export function createBrand(data: BrandFormData): Promise<ApiResponse<{ id: number; code: string }>> {
  return request.post('/brands', data) as any
}

export function updateBrand(id: number, data: Partial<BrandFormData>): Promise<ApiResponse<null>> {
  return request.put(`/brands/${id}`, data) as any
}

export function deleteBrand(id: number): Promise<ApiResponse<null>> {
  return request.delete(`/brands/${id}`) as any
}

export function getBrandSeo(brandId: number): Promise<ApiResponse<BrandSeoData>> {
  return request.get(`/brands/${brandId}/seo`) as any
}

export function updateBrandSeo(brandId: number, seoData: BrandSeoItem[]): Promise<ApiResponse<null>> {
  return request.put(`/brands/${brandId}/seo`, { seoData }) as any
}
