import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import {
  USER_COOKIE_NAME,
  parseUserCookie,
} from "@/features/auth/utils/auth.utils"
import { PaymentPage } from "@/features/payments/components/payment-page"

type CheckoutRouteProps = {
  params: Promise<{ bookingId: string }>
}

export default async function CheckoutRoute({ params }: CheckoutRouteProps) {
  const [{ bookingId }, cookieStore] = await Promise.all([params, cookies()])
  const user = parseUserCookie(cookieStore.get(USER_COOKIE_NAME)?.value)

  if (!user) redirect("/login")

  return <PaymentPage bookingId={bookingId} userId={user.id} />
}
