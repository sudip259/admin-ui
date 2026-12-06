import { ROLES } from "@/features/auth/constants/role.constants"
import DashboardShell from "@/features/dashboard/dashboard-shell"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default async function DashboardLayout(props: DashboardLayoutProps) {
  const { children } = props
  const cookieStore = await cookies()
  const userRole = cookieStore.get("userRole")?.value
  if (userRole !== ROLES.ADMIN && userRole !== ROLES.SUPERADMIN) {
    redirect("/login")
  }

  return (
    <DashboardShell
      username={cookieStore.get("username")?.value ?? "Unknown user"}
      userRole={userRole}
    >
      {children}
    </DashboardShell>
  )
}
