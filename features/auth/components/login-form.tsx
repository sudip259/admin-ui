"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { useQueryClient } from "@tanstack/react-query"
import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff, LockKeyhole } from "lucide-react"

import { Button } from "@/components/ui/button"
import { RHFInput } from "@/components/common/rhf/rhf-input"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { loginSchema } from "../schemas/login.schema"
import { useLogin } from "../queries/auth.mutations"
import type { LoginFormValues } from "../types/ui-types"
import { AxiosError } from "axios"

export default function LoginForm() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [showPassword, setShowPassword] = useState(false)

  const loginMutation = useLogin()

  const { handleSubmit, control } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  })

  const onSubmit = async (credentials: LoginFormValues) => {
    await loginMutation.mutateAsync(credentials)
    queryClient.clear()
    router.replace("/dashboard")
  }

  const isInvalidCredentials =
    loginMutation.error instanceof AxiosError &&
    loginMutation.error.response?.status === 401

  const hasLoginError =
    loginMutation.error instanceof AxiosError &&
    loginMutation.error.response?.status !== 401

  const errorClassName = `rounded-lg border border-destructive/20 bg-destructive/5 p-2 text-sm text-destructive mb-4`

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-muted/40 px-4 py-10">
      <div className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 -bottom-32 size-96 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative w-full max-w-[420px]">
        <div className="rounded-2xl border bg-card p-7 shadow-xl shadow-black/[0.03] sm:p-9">
          {/* Header */}
          <div className="mb-8 space-y-3 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
              <LockKeyhole className="size-5" />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl font-semibold tracking-tight">
                Welcome back
              </h1>
              <p className="text-sm text-muted-foreground">
                Enter your credentials to access your account.
              </p>
            </div>
          </div>

          {isInvalidCredentials && (
            <div className={errorClassName}>
              Invalid username or password. Please try again.
            </div>
          )}

          {hasLoginError && (
            <div className={errorClassName}>
              Something went wrong. Please try again.
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            {/* Username */}
            <RHFInput
              control={control}
              name="username"
              label="Username"
              placeholder="Enter your username"
              autoComplete="username"
              required
              className="h-11 bg-background"
            />

            <RHFInput
              control={control}
              name="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className="h-11 bg-background"
              endAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              }
            />

            {/* Submit */}
            <Button
              type="submit"
              disabled={loginMutation.isPending}
              className="h-11 w-full font-medium shadow-sm"
            >
              {loginMutation.isPending ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs leading-relaxed text-muted-foreground">
            By signing in, you agree to our{" "}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <span className="cursor-not-allowed font-medium text-muted-foreground/60 underline underline-offset-4">
                    Privacy Policy
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Coming soon</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            .
          </p>
        </div>
      </div>
    </main>
  )
}
