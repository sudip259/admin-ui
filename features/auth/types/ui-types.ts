import { z } from "zod"

import { ROLES } from "@/features/auth/constants/role.constants"
import { loginSchema } from "../schemas/login.schema"

export type UserRole = (typeof ROLES)[keyof typeof ROLES]

export interface LoginRequest {
  username: string
  password: string
}

export type LoginFormValues = z.infer<typeof loginSchema>
