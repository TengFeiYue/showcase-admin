import request from './request'
import type { ContactSubmission, PaginatedResponse, ApiResponse } from '@/types'

export interface ContactQueryParams {
  page?: number
  limit?: number
  isRead?: boolean | ''
}

// List contacts
export function getContacts(params: ContactQueryParams): Promise<PaginatedResponse<ContactSubmission>> {
  return request.get('/contacts', { params }) as any
}

// Get contact detail
export function getContact(id: number): Promise<ApiResponse<ContactSubmission>> {
  return request.get(`/contacts/${id}`) as any
}

// Mark as read
export function markContactRead(id: number): Promise<ApiResponse<null>> {
  return request.patch(`/contacts/${id}/read`) as any
}

// Delete contact
export function deleteContact(id: number): Promise<ApiResponse<null>> {
  return request.delete(`/contacts/${id}`) as any
}
