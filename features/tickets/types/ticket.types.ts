export type TicketTier = "VIP" | "FRONT_ROW" | "GA"

export interface Ticket {
  id: string
  tier: TicketTier
  currency: string
  priceCents: number
  total: number
  available: number
}
