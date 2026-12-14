"use client"

import { Clock3 } from "lucide-react"

import { useCountdown } from "../hooks/use-countdown"

type CountdownProps = {
  expiresAt: string | null
  onExpire: () => void
}

export function Countdown({ expiresAt, onExpire }: CountdownProps) {
  const secondsLeft = useCountdown(expiresAt, onExpire)

  if (!expiresAt) return null

  return (
    <p
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ${secondsLeft === 0 ? "bg-destructive/10 text-destructive" : "bg-amber-500/15 text-amber-800 dark:text-amber-300"}`}
      role="timer"
    >
      <Clock3 className="size-4" />
      {secondsLeft > 0
        ? `Tickets are held for ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")} — complete payment before then or they will be released.`
        : "Hold expired — checking your booking status…"}
    </p>
  )
}
