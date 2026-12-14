"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { ArrowRight, Music2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/schemas/login.schema"
import { users } from "@/features/users/data/users"
import { setUser } from "../utils/auth.utils"

export function LoginPage() {
  const router = useRouter()
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const handleSubmit = ({ email, password }: LoginFormValues) => {
    form.clearErrors("root")

    const user = users.find(
      (candidate) =>
        candidate.email.toLowerCase() === email.trim().toLowerCase() &&
        candidate.password === password
    )

    if (!user) {
      form.setError("root", {
        type: "validate",
        message: "Email or password is incorrect.",
      })
      return
    }

    setUser({ id: user.id, email: user.email, name: user.name })
    router.push("/")
    router.refresh()
  }

  const handleSimulateLogin = () => {
    const demoUser = users[0]
    if (!demoUser) return
    setUser({ id: demoUser.id, email: demoUser.email, name: demoUser.name })
    router.push("/")
    router.refresh()
  }

  const { errors } = form.formState

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md">
        <CardHeader className="px-7 pt-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Music2 className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-wide text-primary">
                TICKET BOOKING
              </p>
              <p className="text-sm text-muted-foreground">Ticket booking</p>
            </div>
          </div>
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Sign in to continue
          </CardTitle>
          <CardDescription>
            Enter your email and password to book tickets.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-7 pb-8">
          <form
            className="space-y-5"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <div className="space-y-2">
              <Label htmlFor="email">
                Email<span className="ml-1 text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-required="true"
                {...form.register("email")}
              />
              {errors.email?.message && (
                <p className="text-xs text-destructive" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">
                Password<span className="ml-1 text-destructive">*</span>
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-required="true"
                {...form.register("password")}
              />
              {errors.password?.message && (
                <p className="text-xs text-destructive" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>

            {errors.root?.message && (
              <p role="alert" className="text-sm text-destructive">
                {errors.root.message}
              </p>
            )}

            <Button className="w-full" size="lg" type="submit">
              Log in
              <ArrowRight />
            </Button>
          </form>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4 w-full"
            onClick={handleSimulateLogin}
          >
            Simulate login (demo: {users[0]?.email})
          </Button>
        </CardContent>
      </Card>
    </main>
  )
}
