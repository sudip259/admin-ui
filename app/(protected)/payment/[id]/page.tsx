import { redirect } from "next/navigation"

type PaymentRouteProps = {
  params: Promise<{ id: string }>
}

export default async function PaymentRoute({ params }: PaymentRouteProps) {
  const { id } = await params
  redirect(`/checkout/${id}`)
}
