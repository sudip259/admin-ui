import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { clientService } from "../services/client.service"
import type { ClientsQueryParams } from "../types/ui-types"

export const CLIENT_QUERY_KEY = ["clients"] as const

export const useClients = (params: ClientsQueryParams) =>
  useQuery({
    queryKey: [...CLIENT_QUERY_KEY, params],
    queryFn: () => clientService.getClients(params),
    placeholderData: keepPreviousData,
  })
