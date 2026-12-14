import type { Payment } from "@/features/payments/types/payment.types"
import type { TicketTier } from "@/features/tickets/types/ticket.types"

export type BookingStatus =
  "PENDING" | "CONFIRMED" | "FAILED" | "CANCELLED" | "EXPIRED"

export interface BookingItemRequest {
  tier: TicketTier
  quantity: number
}

export interface CreateBookingRequest {
  userId: string,
  items: BookingItemRequest[]
  idempotencyKey: string;
}

export interface BookingItem {
  id?: string
  bookingId?: string
  tier: TicketTier
  quantity: number
  unitPriceCents: number
  lineTotalCents: number
}

export interface Booking {
  id: string
  userId: string
  status: BookingStatus
  currency: string
  totalCents: number
  items: BookingItem[]
  payment?: Payment | null
  expiresAt: string | null
  createdAt: string
}

export interface BookingListParams {
  page: number
  limit: number
  status?: BookingStatus
}

export interface PaginatedBookingsResponse {
  data: Booking[]
  total: number
  page: number
  limit: number
}
