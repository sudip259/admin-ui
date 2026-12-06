"use client"

import { useState } from "react"
import {
  getCoreRowModel,
  useReactTable,
  type PaginationState,
} from "@tanstack/react-table"

import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { DataTablePagination } from "@/components/common/data-table-pagination"
import { SearchInput } from "@/components/common/search-input"
import { UserFormDialog } from "@/features/users/components/user-form-dialog"
import { useDeleteUser } from "@/features/users/queries/user.mutations"
import { useUsers } from "@/features/users/queries/user.queries"
import type { User } from "@/features/users/types/ui-types"
import { createUserColumns } from "@/features/auth/components/user-columns"
import UserTable from "@/features/auth/components/users-table"

const INITIAL_PAGE_SIZE = 10

export default function UsersPage() {
  const [search, setSearch] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: INITIAL_PAGE_SIZE,
  })
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [deleteError, setDeleteError] = useState("")

  const columns = createUserColumns({
    onEdit: setEditingUser,
    onDelete: (user) => {
      setSelectedUser(user)
    },
  })

  const {
    data: usersResponse = {
      users: [],
      meta: {
        page: 1,
        limit: INITIAL_PAGE_SIZE,
        total: 0,
        totalPages: 0,
      },
    },
    isFetching,
    isError,
  } = useUsers({
    search,
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
  })

  const { users, meta } = usersResponse
  const totalUsers = meta.total
  const deleteUserMutation = useDeleteUser()

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: users,
    columns,
    getCoreRowModel: getCoreRowModel(),
    state: { pagination },
    onPaginationChange: setPagination,
    manualPagination: true,
    manualSorting: true,
    pageCount: meta.totalPages,
  })

  const rows = table.getRowModel().rows

  const handleDelete = async () => {
    if (!selectedUser) return

    setDeleteError("")
    try {
      await deleteUserMutation.mutateAsync(selectedUser.id)
      setSelectedUser(null)
    } catch {
      setDeleteError("Failed to delete user. Please try again.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage and view all registered users.
          </p>
        </div>
        <UserFormDialog />
      </div>

      <div className="rounded-xl border bg-card">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">All Users</h2>
            <p className="text-sm text-muted-foreground">
              {totalUsers} users found
            </p>
          </div>
          <SearchInput
            ariaLabel="Search users"
            placeholder="Search users..."
            onSearch={(value) => {
              setSearch(value)
              setPagination((current) => ({ ...current, pageIndex: 0 }))
            }}
          />
        </div>

        <UserTable
          table={table}
          columns={columns}
          rows={rows}
          isFetching={isFetching}
          isError={isError}
          search={search}
        />

        <DataTablePagination
          table={table}
          totalRows={totalUsers}
          isLoading={isFetching}
        />
      </div>

      <ConfirmDialog
        open={Boolean(selectedUser)}
        onOpenChange={(open) => {
          if (!open && !deleteUserMutation.isPending) {
            setSelectedUser(null)
            setDeleteError("")
          }
        }}
        title="Delete User"
        description={
          deleteError ||
          (selectedUser
            ? `Are you sure you want to delete "${selectedUser.username}"? This action cannot be undone.`
            : "Are you sure you want to delete this user? This action cannot be undone.")
        }
        confirmText="Delete"
        isLoading={deleteUserMutation.isPending}
        onConfirm={handleDelete}
      />

      {editingUser && (
        <UserFormDialog
          user={editingUser}
          open={Boolean(editingUser)}
          onOpenChange={(open) => {
            if (!open) setEditingUser(null)
          }}
        />
      )}
    </div>
  )
}
