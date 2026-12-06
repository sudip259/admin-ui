import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { userService } from "../services/user.service"
import type { UsersQueryParams } from "../types/ui-types"

export const USER_QUERY_KEY = ["users"] as const

export const useUsers = (params: UsersQueryParams) => {
  return useQuery({
    queryKey: [...USER_QUERY_KEY, params],
    queryFn: () => userService.getUsers(params),
    placeholderData: keepPreviousData,
  })
}
