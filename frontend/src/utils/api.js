import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 15000,
})

// Attach token to every request
api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('nexbank_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      sessionStorage.removeItem('nexbank_token')
      sessionStorage.removeItem('nexbank_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api