import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import {
  USER_COOKIE_NAME,
  parseUserCookie,
} from "@/features/auth/utils/auth.utils"
import { TicketBookingPage } from "@/features/tickets/components/ticket-booking-page"

export default async function HomePage() {
  const cookieStore = await cookies()
  const user = parseUserCookie(cookieStore.get(USER_COOKIE_NAME)?.value)

  if (!user) redirect("/login")

  return <TicketBookingPage userId={user.id} />
}
