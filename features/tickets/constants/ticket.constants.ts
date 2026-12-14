import type { TicketTier } from "../types/ticket.types"

export const TIER_LABELS: Record<TicketTier, string> = {
  VIP: "VIP",
  FRONT_ROW: "Front Row",
  GA: "GA",
}

export const TIER_DESCRIPTIONS: Record<TicketTier, string> = {
  VIP: "Best seats in the house with premium lounge access.",
  FRONT_ROW: "Right at the stage — feel every beat up close.",
  GA: "General admission — stand anywhere in the bowl.",
}
