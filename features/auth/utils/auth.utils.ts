import Cookies from "js-cookie"

import type { User } from "@/features/users/types/user.types"

export const USER_COOKIE_NAME = "user"

export const parseUserCookie = (raw?: string): User | null => {
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

export const setUser = (user: User): void => {
  Cookies.set(USER_COOKIE_NAME, JSON.stringify(user), {
    expires: 1,
    path: "/",
    sameSite: "Lax",
  })
}

export const getUser = (): User | null => {
  if (typeof window === "undefined") return null
  return parseUserCookie(Cookies.get(USER_COOKIE_NAME))
}

export const logoutUser = (): void => {
  Cookies.remove(USER_COOKIE_NAME, { path: "/" })
}
