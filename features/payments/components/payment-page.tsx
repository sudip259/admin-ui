"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  CreditCard,
  LoaderCircle,
  Lock,
  RotateCcw,
  Ticket as TicketIcon,
  XCircle,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { BookingStatusBadge } from "@/features/bookings/components/booking-status-badge"
import { Countdown } from "@/features/bookings/components/countdown"
import { useBooking } from "@/features/bookings/queries/booking.queries"
import { formatTicketSummary } from "@/features/bookings/utils/booking.utils"
import { TIER_LABELS } from "@/features/tickets/constants/ticket.constants"
import { formatCurrency } from "@/lib/currency"
import {
  useCancelPayment,
  useConfirmPayment,
} from "../queries/payment.mutations"
import { PaymentStatusBadge } from "./payment-status-badge"

type PaymentPageProps = {
  bookingId: string
  userId: string
}

export function PaymentPage({ bookingId, userId }: PaymentPageProps) {
  const router = useRouter()
  const bookingQuery = useBooking(bookingId)
  const confirmPayment = useConfirmPayment()
  const cancelPayment = useCancelPayment()
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [expired, setExpired] = useState(false)

  const booking = bookingQuery.data
  const paymentId = booking?.payment?.id

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      {bookingQuery.isPending && (
        <Card>
          <CardContent className="flex items-center gap-3 py-10 text-sm text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin" /> Loading your
            booking…
          </CardContent>
        </Card>
      )}

      {bookingQuery.isError && (
        <Card>
          <CardContent className="py-6">
            <div className="flex items-start gap-3">
              <CircleAlert className="mt-0.5 size-5 text-destructive" />
              <div className="flex-1">
                <p className="font-medium">We couldn’t find this booking</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {bookingQuery.error instanceof Error
                    ? bookingQuery.error.message
                    : "Something went wrong. Please try again."}
                </p>
                <Link
                  href="/"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "mt-4",
                  })}
                >
                  Back to tickets
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {booking?.status === "PENDING" && (
        <Card>
          <CardContent className="space-y-6 py-8">
            <div className="space-y-3 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-md bg-muted">
                <CreditCard className="size-6" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">
                {booking.payment?.status === "FAILED"
                  ? "Retry your payment"
                  : "Complete your payment"}
              </h1>
              <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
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
              <Countdown
                expiresAt={booking.expiresAt}
                onExpire={() => {
                  setExpired(true)
                  bookingQuery.refetch()
                }}
              />
            </div>

            <div className="rounded-md bg-muted/60 p-4">
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                <TicketIcon className="size-4" /> Tickets
              </p>
              {booking.items.map((item) => (
                <p
                  key={item.tier}
                  className="flex items-center justify-between py-1 text-sm"
                >
                  <span className="font-medium">
                    {TIER_LABELS[item.tier]} × {item.quantity}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {formatCurrency(item.lineTotalCents, booking.currency)}
                  </span>
                </p>
              ))}
              <div className="my-3 border-t" />
              <p className="flex items-center justify-between">
                <span className="font-medium">Total</span>
                <span className="text-lg font-bold tabular-nums">
                  {formatCurrency(booking.totalCents, booking.currency)}
                </span>
              </p>
            </div>

            {!paymentId && (
              <div
                role="alert"
                className="rounded-lg bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300"
              >
                Payment details are currently unavailable for this booking.
              </div>
            )}

            {expired && (
              <div
                role="alert"
                className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
              >
                This hold has expired and your tickets were released.
              </div>
            )}

            {confirmPayment.isError && (
              <div
                role="alert"
                className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
              >
                Payment confirmation failed:{" "}
                {confirmPayment.error instanceof Error
                  ? confirmPayment.error.message
                  : "Please try again."}
              </div>
            )}

            {cancelPayment.isError && (
              <div
                role="alert"
                className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
              >
                Couldn’t cancel booking:{" "}
                {cancelPayment.error instanceof Error
                  ? cancelPayment.error.message
                  : "Please try again."}
              </div>
            )}

            <div className="space-y-3">
              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={
                  !paymentId ||
                  (booking.payment?.status !== "PENDING" &&
                    booking.payment?.status !== "FAILED") ||
                  expired ||
                  confirmPayment.isPending ||
                  cancelPayment.isPending
                }
                onClick={() => {
                  if (
                    !paymentId ||
                    confirmPayment.isPending ||
                    cancelPayment.isPending
                  ) {
                    return
                  }
                  confirmPayment.mutate({ paymentId, userId })
                }}
              >
                {confirmPayment.isPending ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <Lock />
                )}
                {expired && "Booking expired"}
                {!expired &&
                  booking.payment?.status === "FAILED" &&
                  `Retry payment of ${formatCurrency(booking.totalCents, booking.currency)}`}
                {!expired &&
                  booking.payment?.status !== "FAILED" &&
                  `Pay ${formatCurrency(booking.totalCents, booking.currency)} & confirm booking`}
              </Button>

              {confirmingCancel ? (
                <div className="space-y-2 rounded-md border p-3 text-sm">
                  <p className="font-medium">Cancel this booking?</p>
                  <p className="text-muted-foreground">
                    Your held tickets ({formatTicketSummary(booking.items)})
                    will be released.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={
                        confirmPayment.isPending || cancelPayment.isPending
                      }
                      onClick={() => {
                        if (
                          !paymentId ||
                          confirmPayment.isPending ||
                          cancelPayment.isPending
                        ) {
                          return
                        }
                        cancelPayment.mutate({ paymentId, userId })
                      }}
                    >
                      {cancelPayment.isPending && (
                        <LoaderCircle className="animate-spin" />
                      )}{" "}
                      Yes, cancel booking
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={
                        confirmPayment.isPending || cancelPayment.isPending
                      }
                      onClick={() => setConfirmingCancel(false)}
                    >
                      Keep booking
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="w-full"
                  disabled={
                    confirmPayment.isPending ||
                    cancelPayment.isPending ||
                    expired ||
                    !paymentId
                  }
                  onClick={() => setConfirmingCancel(true)}
                >
                  Cancel booking
                </Button>
              )}
            </div>

            <Link
              href="/bookings"
              className="flex items-center justify-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              <ArrowLeft className="size-4" /> Back to bookings
            </Link>
          </CardContent>
        </Card>
      )}

      {booking?.status === "CONFIRMED" && (
        <Card>
          <CardContent className="space-y-4 py-10 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-500/15">
              <CheckCircle2 className="size-8 text-emerald-600" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">
              You’re booked!
            </h1>
            <p className="text-sm leading-6 text-muted-foreground">
              {formatTicketSummary(booking.items)} —{" "}
              {formatCurrency(booking.totalCents, booking.currency)} paid.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                size="lg"
                onClick={() => router.push("/bookings")}
              >
                View bookings
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => router.push("/")}
              >
                <RotateCcw /> Book more tickets
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {booking &&
        (booking.status === "FAILED" ||
          booking.status === "CANCELLED" ||
          booking.status === "EXPIRED") && (
          <Card>
            <CardContent className="space-y-4 py-10 text-center">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-destructive/10">
                <XCircle className="size-8 text-destructive" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">
                {booking.status === "EXPIRED" && "Booking expired"}
                {booking.status === "FAILED" && "Booking failed"}
                {booking.status === "CANCELLED" && "Booking cancelled"}
              </h1>
              <p className="text-sm leading-6 text-muted-foreground">
                Your {formatTicketSummary(booking.items)} were released. Nothing
                was charged.
              </p>
              <Button type="button" size="lg" onClick={() => router.push("/")}>
                <RotateCcw /> Start a new booking
              </Button>
            </CardContent>
          </Card>
        )}
    </main>
  )
}
