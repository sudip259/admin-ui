"use client"

import { useEffect, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"

import { getUser } from "../utils/auth.utils"

type AuthGuardProps = {
  children: ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const user = getUser()
    const isLoginPage = pathname === "/login"
    if (!user && !isLoginPage) router.replace("/login")
    else if (user && isLoginPage) router.replace("/")
  }, [pathname, router])

  return <>{children}</>
}
