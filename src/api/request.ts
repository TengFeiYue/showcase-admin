import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  baseURL: '/api/admin',
  timeout: 15000,
})

// Request interceptor - attach auth token and brand code
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    // Attach current brand code to every request
    const brandCode = localStorage.getItem('admin_brand_code')
    if (brandCode) {
      config.headers['X-Brand-Code'] = brandCode
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Response interceptor - handle errors globally
request.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    const message = error.response?.data?.error || error.message || 'Request failed'
    ElMessage.error(message)

    // Redirect to login on 401
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_username')
      window.location.href = '/login'
    }

    return Promise.reject(error)
  },
)

export default request
