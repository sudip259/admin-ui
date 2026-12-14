import { useMutation, useQueryClient } from "@tanstack/react-query"

import { cancelPayment, confirmPayment } from "../services/payment.service"

export const useConfirmPayment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: confirmPayment,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] })
      queryClient.invalidateQueries({ queryKey: ["bookings"] })
      queryClient.invalidateQueries({ queryKey: ["booking"] })
    },
  })
}

export const useCancelPayment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelPayment,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] })
      queryClient.invalidateQueries({ queryKey: ["bookings"] })
      queryClient.invalidateQueries({ queryKey: ["booking"] })
    },
  })
}
