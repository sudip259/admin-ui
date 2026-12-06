type AuthCookieName = "accessToken" | "refreshToken"

// Server layouts use the identity cookies; Axios reads the token cookies for API requests.
const cookieAttributes = `Path=/; SameSite=Lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}`

export const getAuthCookie = (name: AuthCookieName) => {
  if (typeof document === "undefined") return null

  const cookie = document.cookie
    .split("; ")
    .find((value) => value.startsWith(`${name}=`))

  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null
}

export const setAuthCookies = (
  accessToken: string,
  refreshToken: string,
  username: string,
  role: string
) => {
  setTokenCookies(accessToken, refreshToken)
  document.cookie = `username=${encodeURIComponent(username)}; ${cookieAttributes}`
  document.cookie = `userRole=${encodeURIComponent(role)}; ${cookieAttributes}`
}

export const setTokenCookies = (accessToken: string, refreshToken: string) => {
  document.cookie = `accessToken=${encodeURIComponent(accessToken)}; ${cookieAttributes}`
  document.cookie = `refreshToken=${encodeURIComponent(refreshToken)}; ${cookieAttributes}`
}

export const clearAuthCookies = () => {
  for (const name of ["accessToken", "refreshToken", "username", "userRole"]) {
    document.cookie = `${name}=; ${cookieAttributes}; Max-Age=0`
  }
}
