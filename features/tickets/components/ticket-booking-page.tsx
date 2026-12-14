"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Check,
  CircleAlert,
  LoaderCircle,
  Minus,
  Plus,
  Ticket as TicketIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatTicketSummary } from "@/features/bookings/utils/booking.utils"
import { useCreateBooking } from "@/features/bookings/queries/booking.mutations"
import {
  TIER_DESCRIPTIONS,
  TIER_LABELS,
} from "@/features/tickets/constants/ticket.constants"
import { useTickets } from "@/features/tickets/queries/ticket.queries"
import type { TicketTier } from "@/features/tickets/types/ticket.types"
import { cn } from "@/lib/cn"
import { formatCurrency } from "@/lib/currency"

const INITIAL_QUANTITIES: Record<TicketTier, number> = {
  VIP: 0,
  FRONT_ROW: 0,
  GA: 0,
}

type TicketBookingPageProps = {
  userId: string
}

export function TicketBookingPage({ userId }: TicketBookingPageProps) {
  const router = useRouter()
  const ticketsQuery = useTickets()
  const createBooking = useCreateBooking()
  const [quantities, setQuantities] =
    useState<Record<TicketTier, number>>(INITIAL_QUANTITIES)

  const tickets = ticketsQuery.data ?? []
  const selectedTickets = tickets.filter(
    (ticket) => quantities[ticket.tier] > 0
  )
  const totalCount = selectedTickets.reduce(
    (sum, ticket) => sum + quantities[ticket.tier],
    0
  )
  const totalCents = selectedTickets.reduce(
    (sum, ticket) => sum + ticket.priceCents * quantities[ticket.tier],
    0
  )

  const handleBook = () => {
    if (!totalCount || createBooking.isPending) return
    const idempotencyKey = crypto.randomUUID()

    createBooking.mutate(
      {
        userId,
        idempotencyKey,
        items: selectedTickets.map((ticket) => ({
          tier: ticket.tier,
          quantity: quantities[ticket.tier],
        })),
      },
      {
        onSuccess: (booking) => router.push(`/checkout/${booking.id}`),
      }
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Book tickets
        </h1>
        <p className="mt-2 text-muted-foreground">
          Select tickets and continue to payment. Your tickets are held while
          you pay.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-labelledby="tickets-heading">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 id="tickets-heading" className="text-xl font-semibold">
                Choose your tickets
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Select how many of each tier you need, then continue to payment.
              </p>
            </div>
            {tickets.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={ticketsQuery.isFetching}
                onClick={() => ticketsQuery.refetch()}
              >
                {ticketsQuery.isFetching && (
                  <LoaderCircle className="animate-spin" />
                )}
                Refresh
              </Button>
            )}
          </div>

          {ticketsQuery.isPending && (
            <Card>
              <CardContent className="flex items-center gap-3 py-8 text-sm text-muted-foreground">
                <LoaderCircle className="size-5 animate-spin" />
                Loading tickets...
              </CardContent>
            </Card>
          )}

          {ticketsQuery.isError && (
            <Card>
              <CardContent className="py-6">
                <div className="flex items-start gap-3">
                  <CircleAlert className="mt-0.5 size-5 text-destructive" />
                  <div className="flex-1">
                    <p className="font-medium">Tickets could not be loaded</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {ticketsQuery.error instanceof Error
                        ? ticketsQuery.error.message
                        : "Something went wrong. Please try again."}
                    </p>
                    <Button
                      className="mt-4"
                      variant="outline"
                      onClick={() => ticketsQuery.refetch()}
                    >
                      Try again
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-3">
            {tickets.map((ticket) => (
              <Card
                key={ticket.tier}
                className={cn(
                  !ticket.available && "opacity-60",
                  ticket.available > 0 &&
                    quantities[ticket.tier] > 0 &&
                    "ring-1 ring-primary/40"
                )}
              >
                <CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-md bg-muted">
                      <TicketIcon className="size-5" />
                    </div>
                    <div>
                      <h3 className="flex items-center gap-2 font-semibold">
                        {TIER_LABELS[ticket.tier]}
                        {ticket.tier === "VIP" && (
                          <Badge variant="secondary">Best seats</Badge>
                        )}
                      </h3>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {TIER_DESCRIPTIONS[ticket.tier]}
                      </p>
                      <p
                        className={`mt-1 text-xs font-medium ${ticket.available ? "text-muted-foreground" : "text-destructive"}`}
                      >
                        {ticket.available
                          ? `${ticket.available} of ${ticket.total} available`
                          : "Sold out"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <p className="min-w-20 text-right text-lg font-bold tabular-nums">
                      {formatCurrency(ticket.priceCents, ticket.currency)}
                    </p>
                    {ticket.available ? (
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label="Remove one ticket"
                          disabled={
                            createBooking.isPending ||
                            quantities[ticket.tier] === 0
                          }
                          onClick={() =>
                            setQuantities((prev) => ({
                              ...prev,
                              [ticket.tier]: prev[ticket.tier] - 1,
                            }))
                          }
                        >
                          <Minus />
                        </Button>
                        <span
                          className="w-6 text-center font-medium tabular-nums"
                          aria-live="polite"
                        >
                          {quantities[ticket.tier]}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label="Add one ticket"
                          disabled={
                            createBooking.isPending ||
                            quantities[ticket.tier] >= ticket.available
                          }
                          onClick={() =>
                            setQuantities((prev) => ({
                              ...prev,
                              [ticket.tier]: prev[ticket.tier] + 1,
                            }))
                          }
                        >
                          <Plus />
                        </Button>
                      </div>
                    ) : (
                      <Badge variant="secondary">Sold out</Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <aside aria-labelledby="summary-heading" className="lg:sticky lg:top-6">
          <Card>
            <CardHeader>
              <CardTitle id="summary-heading">Your booking</CardTitle>
              <CardDescription>
                {totalCount === 1
                  ? "1 ticket selected"
                  : `${totalCount} tickets selected`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedTickets.length ? (
                selectedTickets.map((ticket) => (
                  <p
                    key={ticket.tier}
                    className="flex items-center justify-between py-1.5 text-sm"
                  >
                    <span className="flex items-center gap-1.5 font-medium">
                      <Check className="size-4" />
                      {formatTicketSummary([
                        {
                          tier: ticket.tier,
                          quantity: quantities[ticket.tier],
                        },
                      ])}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatCurrency(
                        ticket.priceCents * quantities[ticket.tier],
                        ticket.currency
                      )}
                    </span>
                  </p>
                ))
              ) : (
                <p className="py-3 text-sm text-muted-foreground">
                  No tickets selected yet — use the + buttons to choose how many
                  you need.
                </p>
              )}

              <div className="my-5 border-t" />
              <div className="flex items-center justify-between">
                <span className="font-medium">Total</span>
                <span className="text-xl font-bold tabular-nums">
                  {formatCurrency(totalCents)}
                </span>
              </div>

              {createBooking.isError && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
                >
                  We couldn&apos;t reserve your tickets:{" "}
                  {createBooking.error instanceof Error
                    ? createBooking.error.message
                    : "Please try again."}
                </div>
              )}

              <Button
                className="mt-5 w-full"
                size="lg"
                disabled={!totalCount || createBooking.isPending}
                onClick={handleBook}
              >
                {createBooking.isPending && (
                  <LoaderCircle className="animate-spin" />
                )}
                {createBooking.isPending && "Reserving your tickets…"}
                {!createBooking.isPending &&
                  !totalCount &&
                  "Select tickets to continue"}
                {!createBooking.isPending && totalCount > 0 && (
                  <>
                    Continue to payment — {formatCurrency(totalCents)}
                    <ArrowRight />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </main>
  )
}
