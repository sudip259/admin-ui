export type PaymentStatus = "PENDING" | "CONFIRMED" | "FAILED" | "CANCELLED"

export interface Payment {
  id: string
  reference?: string
  status: PaymentStatus
}

export interface PaymentActionRequest {
  paymentId: string
  userId: string
}
