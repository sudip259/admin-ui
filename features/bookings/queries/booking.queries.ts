import { useQuery } from "@tanstack/react-query"

import { getBooking, getBookings } from "../services/booking.service"
import type { BookingListParams } from "../types/booking.types"

export const useBookings = (params: BookingListParams) =>
  useQuery({
    queryKey: ["bookings", params],
    queryFn: () => getBookings(params),
    placeholderData: (previous) => previous,
  })

export const useBooking = (id: string) =>
  useQuery({
    queryKey: ["booking", id],
    queryFn: () => getBooking(id),
    enabled: Boolean(id),
  })
