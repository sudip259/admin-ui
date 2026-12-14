import { useQuery } from "@tanstack/react-query"

import { getTickets } from "../services/ticket.service"

export const useTickets = () =>
  useQuery({
    queryKey: ["tickets"],
    queryFn: getTickets,
  })
