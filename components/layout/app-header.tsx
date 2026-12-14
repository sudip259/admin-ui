"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { LogOut, Music2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { logoutUser } from "@/features/auth/utils/auth.utils"
import { PaymentPendingPill } from "@/features/payments/components/payment-pending-pill"

type AppHeaderProps = {
  userId: string
  userName: string
}

export function AppHeader({ userId, userName }: AppHeaderProps) {
  const router = useRouter()

  const handleLogout = () => {
    logoutUser()
    router.push("/login")
    router.refresh()
  }

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Music2 className="size-4" />
          </span>
          <span className="font-semibold tracking-tight">Ticket Booking</span>
        </Link>
        <nav className="flex items-center gap-2 sm:gap-4">
          <PaymentPendingPill userId={userId} />
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Tickets
          </Link>
          <Link
            href="/bookings"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            My Bookings
          </Link>
          <span className="hidden text-sm sm:inline">
            <span className="text-muted-foreground">Signed in as </span>
            <span className="font-medium">{userName}</span>
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
          >
            <LogOut />
            Logout
          </Button>
        </nav>
      </div>
    </header>
  )
}
