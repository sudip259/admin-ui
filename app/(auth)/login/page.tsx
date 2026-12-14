import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { LoginPage } from "@/features/auth/components/login-page"
import {
  USER_COOKIE_NAME,
  parseUserCookie,
} from "@/features/auth/utils/auth.utils"

export default async function LoginRoute() {
  const cookieStore = await cookies()
  const user = parseUserCookie(cookieStore.get(USER_COOKIE_NAME)?.value)

  if (user) redirect("/")

  return <LoginPage />
}
