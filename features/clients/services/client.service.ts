import { api } from "@/lib/axios"

import type { ClientApiResponse, ClientsApiResponse } from "../types/api-types"
import type {
  Client,
  ClientFormValues,
  ClientCreateRequest as ClientCreateRequest,
  ClientsQueryParams,
} from "../types/ui-types"

const toClient = (client: ClientApiResponse): Client => {
  const photoUrl = client.profile_image || ""
  const imageName = photoUrl.split("/").pop() || ""

  return {
    id: String(client.id),
    createdByUsername: client.created_by_username,
    firstName: client.first_name,
    lastName: client.last_name,
    gender: client.gender,
    clientType: client.type,
    fileName: imageName.split("?")[0] || "",
  }
}

const toCreateRequest = (client: ClientFormValues): ClientCreateRequest => ({
  first_name: client.firstName,
  last_name: client.lastName,
  gender: client.gender,
  type: client.clientType,
})

const toRequestBody = (
  client: ClientFormValues
): ClientCreateRequest | FormData => {
  const clientFields = toCreateRequest(client)
  // Omit the image field when unchanged so a text-only edit keeps the existing image.
  if (!client.profileImage) return clientFields

  const formData = new FormData()
  Object.entries(clientFields).forEach(([field, value]) => {
    formData.append(field, value)
  })
  formData.append("profile_image", client.profileImage)
  return formData
}

export const clientService = {
  create: async (clients: ClientFormValues[]): Promise<Client[]> => {
    const createdClients = await Promise.all(
      clients.map(async (client) => {
        const { data } = await api.post<ClientApiResponse>(
          "/clients/",
          toRequestBody(client)
        )

        return toClient(data)
      })
    )
    return createdClients
  },

  update: async (id: string, client: ClientFormValues): Promise<Client> => {
    const { data } = await api.patch<ClientApiResponse>(
      `/clients/${id}/`,
      toRequestBody(client)
    )
    return toClient(data)
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/clients/${id}/`)
  },

  getClients: async (params: ClientsQueryParams) => {
    const { data } = await api.get<ClientsApiResponse>("/clients/", {
      params: { search: params.search, page: params.page, limit: params.limit },
    })

    return {
      clients: data.results.map(toClient),
      meta: {
        page: params.page,
        limit: params.limit,
        total: data.count,
        totalPages: Math.ceil(data.count / params.limit),
      },
    }
  },
}
