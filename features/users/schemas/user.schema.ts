import { z } from "zod"

import { ROLES } from "@/features/auth/constants/role.constants"

export const userSchema = z.object({
  name: z
    .string()
    .min(1, "Username is required")
    .min(3, "Username must be at least 3 characters")
    .max(50, "Username cannot exceed 50 characters"),
  role: z.enum(ROLES),
  password: z.string().refine((value) => !value || value.length >= 8, {
    message: "Password must be at least 8 characters",
  }),
})
