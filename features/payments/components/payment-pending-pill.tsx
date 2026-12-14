"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Clock3 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { useBookings } from "@/features/bookings/queries/booking.queries"

type PaymentPendingPillProps = {
  userId: string
}

export function PaymentPendingPill({ userId }: PaymentPendingPillProps) {
  const pathname = usePathname()
  const { data } = useBookings({ page: 1, limit: 100, status: "PENDING" })
  const pendingBooking = data?.data.find(
    (booking) => booking.status === "PENDING" && booking.userId === userId
  )

  if (!pendingBooking || pathname === `/checkout/${pendingBooking.id}`) {
    return null
  }

  return (
    <Link
      href={`/checkout/${pendingBooking.id}`}
      aria-label="Complete your pending payment"
    >
      <Badge className="gap-1.5 bg-amber-500 text-white hover:bg-amber-600">
        <Clock3 className="size-3.5" />
        Payment pending
      </Badge>
    </Link>
  )
}
