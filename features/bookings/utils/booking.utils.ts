import { TIER_LABELS } from "@/features/tickets/constants/ticket.constants"
import type { TicketTier } from "@/features/tickets/types/ticket.types"

export const formatShortId = (id: string) =>
  id.length > 8 ? `#${id.slice(0, 8).toUpperCase()}…` : `#${id.toUpperCase()}`

export const formatTicketSummary = (
  items: { tier: TicketTier; quantity: number }[]
) =>
  items.map((item) => `${TIER_LABELS[item.tier]} × ${item.quantity}`).join(", ")
