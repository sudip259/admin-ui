import { ROLES } from "@/features/auth/constants/role.constants"
import ClientsPage from "@/features/clients/components/client-page"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

export default async function ClientPage() {
  const userRole = (await cookies()).get("userRole")?.value
  if (userRole !== ROLES.ADMIN && userRole !== ROLES.SUPERADMIN) {
    redirect("/login")
  }

  return <ClientsPage userRole={userRole} />
}
