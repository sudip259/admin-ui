import axios, { type AxiosError } from "axios"
import { clearAuthCookies, getAuthCookie, setTokenCookies } from "./cookies"

declare module "axios" {
  export interface InternalAxiosRequestConfig {
    _retry?: boolean
  }
}

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
})

interface TokenRefreshResponse {
  access: string
  refresh?: string
}

let refreshRequest: Promise<string> | null = null

const clearTokens = () => {
  clearAuthCookies()
}

const redirectToLogin = () => {
  if (window.location.pathname !== "/login") {
    window.location.replace("/login")
  }
}

api.interceptors.request.use((config) => {
  if (typeof window === "undefined") {
    return config
  }

  const accessToken = getAuthCookie("accessToken")
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config
    if (error.response?.status !== 401 || !request) {
      return Promise.reject(error)
    }

    const requestUrl = request.url ?? ""
    // Let auth failures surface directly instead of starting another refresh attempt.
    if (
      requestUrl.includes("/auth/login/") ||
      requestUrl.includes("/auth/refresh/") ||
      requestUrl.includes("/auth/logout/")
    ) {
      return Promise.reject(error)
    }

    if (typeof window === "undefined") {
      return Promise.reject(error)
    }

    if (request._retry) {
      clearTokens()
      redirectToLogin()
      return Promise.reject(error)
    }

    const refreshToken = getAuthCookie("refreshToken")
    if (!refreshToken) {
      clearTokens()
      redirectToLogin()
      return Promise.reject(error)
    }

    request._retry = true
    try {
      // Reuse one refresh call when several requests expire at the same time.
      refreshRequest ??= api
        .post<TokenRefreshResponse>("/auth/refresh/", {
          refresh: refreshToken,
        })
        .then(({ data }) => {
          setTokenCookies(data.access, data.refresh ?? refreshToken)
          return data.access
        })
        .finally(() => {
          refreshRequest = null
        })

      const accessToken = await refreshRequest
      request.headers.Authorization = `Bearer ${accessToken}`
      return api(request)
    } catch (refreshError) {
      clearTokens()
      redirectToLogin()
      return Promise.reject(refreshError)
    }
  }
)
