import axios from 'axios'

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 90000 })
export const tokenKey = 'thesis.session'
api.interceptors.request.use(config => {
  const token = sessionStorage.getItem(tokenKey)
  if (token) config.headers.Authorization = 'Bearer ' + token
  return config
})

api.interceptors.response.use(undefined, error => {
  const current = sessionStorage.getItem(tokenKey)
  if (current && error.response?.status === 401 &&
      error.config?.headers.Authorization === 'Bearer ' + current) {
    sessionStorage.removeItem(tokenKey)
    window.dispatchEvent(new Event('session-expired'))
  }
  return Promise.reject(error)
})

export function errorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return 'Đã xảy ra lỗi. Vui lòng thử lại.'
  if (!error.response) return 'Không kết nối được với máy chủ. Vui lòng thử lại.'
  if (error.response.status === 413) return 'Kích thước tệp vượt quá 30 MB.'
  return error.response.data?.message || 'Không thực hiện được thao tác. Vui lòng thử lại.'
}
