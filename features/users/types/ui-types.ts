import { z } from "zod"

import type { UserRole } from "@/features/auth/types/ui-types"
import { userSchema } from "../schemas/user.schema"

export type UserSortField = "username" | "role" | "createdAt"

export interface User {
  id: string
  username: string
  createdAt: string
  role: UserRole
}

export interface CreateUserRequest {
  username: string
  role: UserRole
  password: string
}

export interface UpdateUserRequest {
  username: string
  role: UserRole
  password?: string
}

export interface UsersQueryParams {
  search: string
  page: number
  limit: number
}

export type UserFormValues = z.infer<typeof userSchema>
