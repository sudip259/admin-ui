"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import {
  Users,
  Building2,
  LayoutDashboard,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  LogOut,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { clearAuthCookies } from "@/lib/cookies"
import { useLogout } from "@/features/auth/queries/auth.mutations"
import { ROLES } from "@/features/auth/constants/role.constants"
import type { UserRole } from "@/features/auth/types/ui-types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const navigation = [
  { title: "Users", href: "/dashboard/users", icon: Users },
  { title: "Clients", href: "/dashboard/clients", icon: Building2 },
]

export default function DashboardLayout({
  children,
  username,
  userRole,
}: {
  children: React.ReactNode
  username: string
  userRole: UserRole
}) {
  const pathname = usePathname()
  const router = useRouter()
  const queryClient = useQueryClient()
  const logoutMutation = useLogout()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onError: (error) =>
        console.error(
          "Failed to revoke the refresh token during logout.",
          error
        ),
      onSettled: () => {
        // Clear the local session even if the API can't revoke an expired refresh token.
        queryClient.clear()
        clearAuthCookies()
        router.replace("/login")
      },
    })
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-6">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <LayoutDashboard className="size-5" />
        </div>
        <Link href="/dashboard">
          <span className="text-lg font-semibold tracking-tight">
            Dashboard
          </span>
        </Link>

        <Button
          variant="ghost"
          size="icon"
          className="ml-auto md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <X className="size-4" />
        </Button>
      </div>

      <Separator />

      {/* Navigation */}
      <div className="flex-1 px-3 py-6">
        <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Management
        </p>

        <nav className="space-y-1">
          {navigation
            .filter(
              (item) =>
                userRole === ROLES.SUPERADMIN ||
                item.href !== "/dashboard/users"
            )
            .map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="size-[18px]" />
                  {item.title}
                  {isActive && <ChevronRight className="ml-auto size-4" />}
                </Link>
              )
            })}
        </nav>
      </div>

      {/* Sidebar footer */}
      <div className="p-4">
        <Separator className="mb-4" />

        <DropdownMenu>
          {/* The trigger IS the button: no nested <button> */}
          <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-muted">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {username.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{username}</p>
              <p className="truncate text-xs text-muted-foreground">
                {userRole === ROLES.SUPERADMIN ? "Superadmin" : "Admin"}
              </p>
            </div>

            <ChevronDown className="size-4 text-muted-foreground" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" side="top" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="cursor-pointer text-destructive focus:text-destructive"
              disabled={logoutMutation.isPending}
              onClick={handleLogout}
            >
              <LogOut className="mr-2 size-4" />
              {logoutMutation.isPending ? "Logging out..." : "Logout"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r md:block">
        {sidebar}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 border-r shadow-xl">
            {sidebar}
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="md:pl-64">
        {/* Mobile top bar */}
        <header className="flex h-16 items-center border-b px-4 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
        </header>

        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}
