import { api } from "@/lib/axios"
import { getAuthCookie, setAuthCookies } from "@/lib/cookies"

import type { LoginResponse } from "../types/api-types"
import type { LoginRequest } from "../types/ui-types"

export const authService = {
  login: async (payload: LoginRequest) => {
    const { data } = await api.post<LoginResponse>("/auth/login/", {
      username: payload.username,
      password: payload.password,
    })

    setAuthCookies(
      data.access,
      data.refresh,
      data.user.username,
      data.user.role
    )
    return data
  },
  logout: async () => {
    const refreshToken = getAuthCookie("refreshToken")

    if (!refreshToken) return

    await api.post("/auth/logout/", { refresh: refreshToken })
  },
}
