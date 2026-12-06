import { cookies } from "next/headers"
import Link from "next/link"
import { ArrowUpRight, Building2, Users } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ROLES } from "@/features/auth/constants/role.constants"

const sections = [
  {
    title: "Users",
    description: "Manage users and their account information.",
    href: "/dashboard/users",
    icon: Users,
    role: ROLES.SUPERADMIN,
  },
  {
    title: "Clients",
    description: "Manage your clients and their information.",
    href: "/dashboard/clients",
    icon: Building2,
    role: ROLES.ADMIN,
  },
]

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const isSuperAdmin = cookieStore.get("userRole")?.value === ROLES.SUPERADMIN
  const visibleSections = sections.filter(
    (section) => section.role === ROLES.ADMIN || isSuperAdmin
  )

  return (
    <div className="mx-auto min-h-[calc(100svh-7rem)] max-w-7xl space-y-8 md:min-h-[calc(100svh-3rem)]">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Quick access to your resources.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {visibleSections.map((section) => {
          const Icon = section.icon

          return (
            <Card
              key={section.title}
              className="group transition-all hover:border-primary/30 hover:shadow-md"
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="size-5" />
                  </div>
                  <ArrowUpRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
                <CardTitle className="pt-2">{section.title}</CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Link
                  href={section.href}
                  className="inline-flex items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Manage {section.title}
                </Link>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
