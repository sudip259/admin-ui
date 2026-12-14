import { useEffect, useRef, useState } from "react"

export const useCountdown = (expiresAt: string | null, onExpire: () => void) => {
  const [now, setNow] = useState(Date.now)
  const onExpireRef = useRef(onExpire)

  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  useEffect(() => {
    if (!expiresAt) return

    const targetTime = new Date(expiresAt).getTime()

    if (targetTime <= Date.now()) {
      onExpireRef.current()
      return
    }

    const interval = setInterval(() => {
      const currentTime = Date.now()
      setNow(currentTime)

      if (currentTime >= targetTime) {
        clearInterval(interval)
        onExpireRef.current()
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [expiresAt])

  if (!expiresAt) return -1

  return Math.max(0, Math.floor((new Date(expiresAt).getTime() - now) / 1000))
}