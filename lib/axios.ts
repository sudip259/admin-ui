import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios"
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

// Stores the active refresh request to prevent multiple refresh calls.
let refreshRequest: Promise<string> | null = null

// Authentication endpoints should not trigger token refresh.
const AUTH_ENDPOINTS = ["/auth/login/", "/auth/refresh/", "/auth/logout/"]

// Add the access token to the request headers.
const attachAccessToken = (config: InternalAxiosRequestConfig) => {
  if (typeof window === "undefined") {
    return config
  }

  const token = getAuthCookie("accessToken")

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
}

// Check whether the failed request is an authentication request.
const isAuthRequest = (url = "") =>
  AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint))

// Clear authentication cookies and redirect the user to login.
const redirectToLogin = () => {
  clearAuthCookies()

  if (window.location.pathname !== "/login") {
    window.location.replace("/login")
  }
}

// Refresh the access token and reuse an existing refresh request if one is running.
const refreshAccessToken = (refreshToken: string): Promise<string> => {
  refreshRequest ??= api
    .post<TokenRefreshResponse>("/auth/refresh/", {
      refresh: refreshToken,
    })
    .then(({ data }) => {
      // Save the new tokens and return the new access token.
      setTokenCookies(data.access, data.refresh ?? refreshToken)
      return data.access
    })
    .finally(() => {
      // Allow another refresh request after this one finishes.
      refreshRequest = null
    })

  return refreshRequest
}

// Retry the failed request using the new access token.
const retryRequest = (
  request: InternalAxiosRequestConfig,
  accessToken: string
) => {
  request.headers.Authorization = `Bearer ${accessToken}`
  return api(request)
}

// Handle unauthorized responses (401) from the API.
const handleUnauthorized = async (error: AxiosError) => {
  const request = error.config

  // Ignore non-401 errors, missing requests, server-side requests, and auth endpoints.
  if (
    error.response?.status !== 401 ||
    !request ||
    typeof window === "undefined" ||
    isAuthRequest(request.url)
  ) {
    return Promise.reject(error)
  }

  // Stop if the request has already been retried.
  if (request._retry) {
    redirectToLogin()
    return Promise.reject(error)
  }

  const refreshToken = getAuthCookie("refreshToken")

  // Redirect to login if no refresh token is available.
  if (!refreshToken) {
    redirectToLogin()
    return Promise.reject(error)
  }

  // Mark the request so it cannot be retried more than once.
  request._retry = true

  try {
    const accessToken = await refreshAccessToken(refreshToken)
    return retryRequest(request, accessToken)
  } catch (refreshError) {
    // Redirect to login if refreshing the token fails.
    redirectToLogin()
    return Promise.reject(refreshError)
  }
}

// Attach the access token before sending each request.
api.interceptors.request.use(attachAccessToken)

// Handle failed responses and attempt token refresh when needed.
api.interceptors.response.use((response) => response, handleUnauthorized)
