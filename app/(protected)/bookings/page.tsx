import { Suspense } from "react"

import { BookingPage } from "@/features/bookings/components/bookings-page"

export default function BookingsRoute() {
  return (
    <Suspense>
      <BookingPage />
    </Suspense>
  )
}
