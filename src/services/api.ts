import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 from the login request means wrong credentials, not an expired session:
    // let the login page show the error instead of reloading it away.
    const isLoginRequest = error.config?.url === '/auth/login'
    if (error.response?.status === 401 && !isLoginRequest) {
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)
