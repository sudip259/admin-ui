import type { ClientType } from "@/features/clients/types/ui-types"

export interface ClientApiResponse {
  id: number
  created_by_username: string | null
  first_name: string
  last_name: string
  gender: "female" | "male" | "other"
  profile_image: string | null
  type: ClientType
}

export interface ClientsApiResponse {
  count: number
  results: ClientApiResponse[]
}
