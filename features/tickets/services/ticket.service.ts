import { api } from "@/lib/axios"

import type { Ticket } from "../types/ticket.types"

export const getTickets = async (): Promise<Ticket[]> => {
  const { data } = await api.get<Ticket[]>("/tickets")
  return data
}
