import { api } from "@/lib/axios"

import type {
  Booking,
  BookingListParams,
  CreateBookingRequest,
  PaginatedBookingsResponse,
} from "../types/booking.types"

export const createBooking = async (
  input: CreateBookingRequest,
): Promise<Booking> => {
  const {idempotencyKey, ...rest} = input
  const { data } = await api.post<Booking>("/bookings", rest, {
    headers: { "Idempotency-Key": input.idempotencyKey },
  })
  return data
}

export const getBookings = async (
  params: BookingListParams
): Promise<PaginatedBookingsResponse> => {
  const { data } = await api.get<PaginatedBookingsResponse>("/bookings", {
    params,
  })
  return data
}

export const getBooking = async (id: string): Promise<Booking> => {
  const { data } = await api.get<Booking>(`/bookings/${id}`)
  return data
}
