import request from './request'
import type { DashboardStats, ApiResponse } from '@/types'

// Get dashboard stats
export function getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
  return request.get('/stats') as any
}

// Login
export function login(username: string, password: string): Promise<ApiResponse<{ token: string; username: string }>> {
  return request.post('/auth', { username, password }) as any
}
