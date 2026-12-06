import { useMutation, useQueryClient } from "@tanstack/react-query"

import { clientService } from "../services/client.service"
import type { ClientFormValues } from "../types/ui-types"
import { CLIENT_QUERY_KEY } from "./client.queries"

export const useCreateClients = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (clients: ClientFormValues[]) => clientService.create(clients),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: CLIENT_QUERY_KEY })
    },
  })
}

export const useUpdateClient = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, client }: { id: string; client: ClientFormValues }) =>
      clientService.update(id, client),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLIENT_QUERY_KEY })
    },
  })
}

export const useDeleteClient = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: clientService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLIENT_QUERY_KEY })
    },
  })
}
