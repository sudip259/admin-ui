"use client"

import { Badge } from "@/components/ui/badge"
import { BOOKING_STATUS_STYLES } from "../constants/booking.constants"
import type { BookingStatus } from "../types/booking.types"

type BookingStatusBadgeProps = {
  status: BookingStatus
}

export function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  return <Badge className={BOOKING_STATUS_STYLES[status]}>{status}</Badge>
}
