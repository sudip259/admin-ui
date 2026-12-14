"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CreditCard,
  RotateCcw,
  Ticket as TicketIcon,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PaymentStatusBadge } from "@/features/payments/components/payment-status-badge"
import { TIER_LABELS } from "@/features/tickets/constants/ticket.constants"
import { formatCurrency } from "@/lib/currency"
import { useBookings } from "../queries/booking.queries"
import { BookingStatusBadge } from "./booking-status-badge"

const PAGE_SIZES = [10, 25, 50]

export function BookingPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const page = Math.max(1, Number(searchParams.get("page")) || 1)
  const rawLimit = Number(searchParams.get("limit"))
  const limit = PAGE_SIZES.includes(rawLimit) ? rawLimit : 10

  const query = useBookings({ page, limit })
  const data = query.data
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1

  const goToPage = (nextPage: number, nextLimit = limit) => {
    const clamped = Math.max(1, Math.min(nextPage, totalPages))
    router.replace(`/bookings?page=${clamped}&limit=${nextLimit}`, {
      scroll: false,
    })
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Booking history
        </h1>
        <p className="mt-2 text-muted-foreground">
          Your bookings, payments and ticket holds.
        </p>
      </div>

      {query.isPending && (
        <div
          className="space-y-3"
          aria-busy="true"
          aria-label="Loading bookings"
        >
          {[0, 1, 2].map((index) => (
            <Card key={index}>
              <CardContent className="space-y-3 py-5">
                <div className="h-4 w-2/5 animate-pulse rounded bg-muted" />
                <div className="h-4 w-3/5 animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {query.isError && (
        <Card>
          <CardContent className="py-6">
            <div className="flex items-start gap-3">
              <CircleAlert className="mt-0.5 size-5 text-destructive" />
              <div className="flex-1">
                <p className="font-medium">Bookings couldn’t be loaded</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {query.error instanceof Error
                    ? query.error.message
                    : "Something went wrong. Please try again."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="mt-4"
                  onClick={() => query.refetch()}
                >
                  <RotateCcw /> Try again
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {data && data.total === 0 && (
        <Card>
          <CardContent className="space-y-4 py-12 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted">
              <TicketIcon className="size-7 text-muted-foreground" />
            </div>
            <div>
              <p className="text-lg font-semibold">No bookings yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                When you book tickets, they will appear here.
              </p>
            </div>
            <Link href="/" className={buttonVariants({ size: "lg" })}>
              Browse tickets <ArrowRight />
            </Link>
          </CardContent>
        </Card>
      )}

      {data && data.total > 0 && (
        <>
          <div
            className={`space-y-3 ${query.isFetching ? "opacity-60" : ""}`}
            aria-busy={query.isFetching}
          >
            {data.data.map((booking) => (
              <Card key={booking.id}>
                <CardContent className="flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <span className="flex items-center gap-1.5">
                        <span className="text-muted-foreground">
                          Booking Status:
                        </span>
                        <BookingStatusBadge status={booking.status} />
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="text-muted-foreground">
                          Payment Status:
                        </span>
                        <PaymentStatusBadge payment={booking.payment} />
                      </span>
                    </div>
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <CalendarDays className="size-4" />
                      {new Date(booking.createdAt).toLocaleString()}
                    </p>
                    <ul className="space-y-0.5 text-sm">
                      {booking.items.map((item) => (
                        <li key={item.tier} className="flex flex-wrap gap-2">
                          <span className="font-medium">
                            {TIER_LABELS[item.tier]}
                          </span>
                          <span className="text-muted-foreground tabular-nums">
                            × {item.quantity}
                          </span>
                          <span className="text-muted-foreground tabular-nums">
                            @{" "}
                            {formatCurrency(
                              item.unitPriceCents,
                              booking.currency
                            )}
                          </span>
                          <span className="tabular-nums">
                            {formatCurrency(
                              item.lineTotalCents,
                              booking.currency
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-end">
                    <p className="text-lg font-bold tabular-nums">
                      {formatCurrency(booking.totalCents, booking.currency)}
                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        {booking.currency}
                      </span>
                    </p>
                    {booking && booking.payment && booking.payment.status === "PENDING" && booking.status === "PENDING" && (
                        <Link
                          href={`/checkout/${booking.id}`}
                          className={buttonVariants({ size: "sm" })}
                        >
                          <CreditCard />{" "}
                          Pay Now
                        </Link>
                      )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Rows per page</span>
              <Select
                value={String(data.limit)}
                onValueChange={(value) => goToPage(1, Number(value))}
              >
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZES.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span>
                {(data.page - 1) * data.limit + 1}–
                {Math.min(data.page * data.limit, data.total)} of {data.total}{" "}
                bookings
              </span>
            </div>

            <Pagination className="mx-0 w-auto justify-end">
              <PaginationContent>
                <PaginationItem>
                  <PaginationLink
                    href={`/bookings?page=${data.page - 1}&limit=${data.limit}`}
                    aria-disabled={data.page <= 1 || query.isFetching}
                    className={
                      data.page <= 1 ? "pointer-events-none opacity-50" : ""
                    }
                    onClick={(event) => {
                      event.preventDefault()
                      if (data.page > 1 && !query.isFetching) {
                        goToPage(data.page - 1)
                      }
                    }}
                  >
                    <ChevronLeft className="size-4" />
                    <span className="hidden sm:block">Previous</span>
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <span className="px-2 text-sm text-muted-foreground">
                    Page {data.page} of {totalPages}
                  </span>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink
                    href={`/bookings?page=${data.page + 1}&limit=${data.limit}`}
                    aria-disabled={data.page >= totalPages || query.isFetching}
                    className={
                      data.page >= totalPages
                        ? "pointer-events-none opacity-50"
                        : ""
                    }
                    onClick={(event) => {
                      event.preventDefault()
                      if (data.page < totalPages && !query.isFetching) {
                        goToPage(data.page + 1)
                      }
                    }}
                  >
                    <span className="hidden sm:block">Next</span>
                    <ChevronRight className="size-4" />
                  </PaginationLink>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </>
      )}
    </main>
  )
}
