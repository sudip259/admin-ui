import type { UserRole } from "./ui-types"

export interface LoginResponse {
  access: string
  refresh: string
  user: {
    id: number
    username: string
    role: UserRole
  }
}
