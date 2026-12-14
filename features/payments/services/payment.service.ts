import { api } from "@/lib/axios"

import type { Payment, PaymentActionRequest } from "../types/payment.types"

export const confirmPayment = async ({
  paymentId,
  userId,
}: PaymentActionRequest): Promise<Payment> => {
  const { data } = await api.patch<Payment>(`/payments/${paymentId}/confirm`, {
    userId,
  })
  return data
}

export const cancelPayment = async ({
  paymentId,
  userId,
}: PaymentActionRequest): Promise<Payment> => {
  const { data } = await api.patch<Payment>(`/payments/${paymentId}/cancel`, {
    userId,
  })
  return data
}
