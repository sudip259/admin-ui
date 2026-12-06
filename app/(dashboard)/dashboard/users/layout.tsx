import { ROLES } from "@/features/auth/constants/role.constants"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

interface UsersLayoutProps {
  children: React.ReactNode
}

export default async function UsersLayout(props: UsersLayoutProps) {
  const userRole = (await cookies()).get("userRole")?.value
  if (userRole !== ROLES.SUPERADMIN) {
    redirect("/dashboard/clients")
  }

  return props.children
}
