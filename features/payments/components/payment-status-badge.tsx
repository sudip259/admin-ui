"use client"

import { Badge } from "@/components/ui/badge"
import { PAYMENT_STATUS_STYLES } from "../constants/payment.constants"
import type { Payment } from "../types/payment.types"

type PaymentStatusBadgeProps = {
  payment?: Payment | null
}

export function PaymentStatusBadge({ payment }: PaymentStatusBadgeProps) {
  if (!payment) return <Badge variant="outline">Unknown</Badge>
  return (
    <Badge className={PAYMENT_STATUS_STYLES[payment.status]}>
      {payment.status}
    </Badge>
  )
}
