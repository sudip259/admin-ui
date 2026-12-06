import type { UserRole } from "@/features/auth/types/ui-types"

export interface UserApiResponse {
  id: number
  username: string
  role: UserRole
  date_joined: string
}

export interface UsersApiResponse {
  count: number
  results: UserApiResponse[]
}
