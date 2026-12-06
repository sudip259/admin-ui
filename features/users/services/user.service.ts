import { api } from "@/lib/axios"
import type { UserApiResponse, UsersApiResponse } from "../types/api-types"
import type {
  CreateUserRequest,
  UpdateUserRequest,
  User,
  UsersQueryParams,
} from "../types/ui-types"

const toUser = (user: UserApiResponse): User => ({
  id: String(user.id),
  username: user.username,
  role: user.role,
  createdAt: user.date_joined,
})

export const userService = {
  getUsers: async (params: UsersQueryParams) => {
    const { data } = await api.get<UsersApiResponse>("/users/", {
      params: {
        search: params.search.trim(),
        page: params.page,
        limit: params.limit,
      },
    })

    return {
      users: data.results.map(toUser),
      meta: {
        page: params.page,
        limit: params.limit,
        total: data.count,
        totalPages: Math.ceil(data.count / params.limit),
      },
    }
  },

  create: async (payload: CreateUserRequest): Promise<User> => {
    const { data } = await api.post<UserApiResponse>("/users/", payload)
    return toUser(data)
  },

  update: async (id: string, payload: UpdateUserRequest): Promise<User> => {
    const { data } = await api.patch<UserApiResponse>(`/users/${id}/`, payload)
    return toUser(data)
  },

  delete: async (id: string): Promise<void> => {
    return await api.delete(`/users/${id}/`)
  },
}
