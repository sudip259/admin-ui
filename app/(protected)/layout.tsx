import type { ReactNode } from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { AppHeader } from "@/components/layout/app-header"
import {
  USER_COOKIE_NAME,
  parseUserCookie,
} from "@/features/auth/utils/auth.utils"

type ProtectedLayoutProps = {
  children: ReactNode
}

export default async function ProtectedLayout({
  children,
}: ProtectedLayoutProps) {
  const cookieStore = await cookies()
  const user = parseUserCookie(cookieStore.get(USER_COOKIE_NAME)?.value)

  if (!user) redirect("/login")

  return (
    <>
      <AppHeader userId={user.id} userName={user.name} />
      {children}
    </>
  )
}
