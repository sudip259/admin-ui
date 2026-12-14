import { useMutation, useQueryClient } from "@tanstack/react-query"

import { createBooking } from "../services/booking.service"

export const useCreateBooking = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createBooking,
    onSuccess: (booking) => {
      queryClient.setQueryData(["booking", booking.id], booking)
      queryClient.invalidateQueries({ queryKey: ["tickets"] })
      queryClient.invalidateQueries({ queryKey: ["bookings"] })
    },
  })
}
