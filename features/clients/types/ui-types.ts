import type { z } from "zod"

import { CLIENT_TYPES } from "@/features/clients/constants/client-type.constants"
import type { clientSchema, clientsFormSchema } from "../schemas/client.schema"

export type ClientType = (typeof CLIENT_TYPES)[keyof typeof CLIENT_TYPES]

export type ClientFormValues = z.infer<typeof clientSchema>
export type ClientsFormValues = z.infer<typeof clientsFormSchema>

export type Client = Pick<
  ClientFormValues,
  "firstName" | "lastName" | "gender" | "clientType" | "fileName"
> & {
  id: string
  createdByUsername: string | null
}

export interface ClientCreateRequest {
  first_name: string
  last_name: string
  gender: "female" | "male" | "other"
  type: ClientType
}

export interface ClientsQueryParams {
  search: string
  page: number
  limit: number
}
