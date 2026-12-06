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
import { ClientFormDialog } from "@/features/clients/components/client-form-dialog"
import { createClientColumns } from "@/features/clients/components/client-columns"
import ClientsTable from "@/features/clients/components/clients-table"
import { useDeleteClient } from "@/features/clients/queries/client.mutations"
import { useClients } from "@/features/clients/queries/client.queries"
import { ROLES } from "@/features/auth/constants/role.constants"
import { CLIENT_TYPES } from "@/features/clients/constants/client-type.constants"
import type { Client } from "@/features/clients/types/ui-types"
import type { UserRole } from "@/features/auth/types/ui-types"

const INITIAL_PAGE_SIZE = 10

export default function ClientsPage({ userRole }: { userRole: UserRole }) {
  const canManageClients = userRole === ROLES.ADMIN
  const [search, setSearch] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: INITIAL_PAGE_SIZE,
  })
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [deleteError, setDeleteError] = useState("")
  const deleteClientMutation = useDeleteClient()

  const searchParams = {
    search: search.trim(),
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
  }
  const {
    data: clientsResponse = {
      clients: [],
      meta: {
        page: 1,
        limit: INITIAL_PAGE_SIZE,
        total: 0,
        totalPages: 0,
      },
    },
    isFetching,
    isError,
  } = useClients(searchParams)
  const { clients, meta } = clientsResponse
  const totalClients = meta.total

  const columns = createClientColumns({
    canManageClients,
    onEdit: setEditingClient,
    onDelete: (client) => {
      setDeleteError("")
      setSelectedClient(client)
    },
  })

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: clients,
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
    if (!selectedClient) return

    setDeleteError("")
    try {
      await deleteClientMutation.mutateAsync(selectedClient.id)
      setSelectedClient(null)
    } catch {
      setDeleteError("Failed to delete client. Please try again.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clients</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {canManageClients
              ? "Manage your clients."
              : "View clients created by all admins."}
          </p>
        </div>
        {canManageClients && (
          <ClientFormDialog
            mode="create"
            onCreate={() => {
              setPagination((current) => ({ ...current, pageIndex: 0 }))
            }}
          />
        )}
      </div>

      <div className="rounded-xl border bg-card">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">All Clients</h2>
            <p className="text-sm text-muted-foreground">
              {totalClients} clients found
            </p>
          </div>
          <SearchInput
            ariaLabel="Search clients"
            placeholder="Search clients..."
            onSearch={(value) => {
              setSearch(value)
              setPagination((current) => ({ ...current, pageIndex: 0 }))
            }}
          />
        </div>

        <ClientsTable
          table={table}
          columns={columns}
          rows={rows}
          isFetching={isFetching}
          isError={isError}
          search={search.trim()}
        />

        <DataTablePagination
          table={table}
          totalRows={totalClients}
          isLoading={isFetching}
        />
      </div>

      {canManageClients && editingClient && (
        <ClientFormDialog
          mode="edit"
          client={editingClient}
          open={Boolean(editingClient)}
          onOpenChange={(open) => {
            if (!open) setEditingClient(null)
          }}
        />
      )}

      {canManageClients && (
        <ConfirmDialog
          open={Boolean(selectedClient)}
          onOpenChange={(open) => {
            if (!open && !deleteClientMutation.isPending) {
              setSelectedClient(null)
              setDeleteError("")
            }
          }}
          title={
            selectedClient
              ? `Delete ${selectedClient.clientType === CLIENT_TYPES.NORMAL ? "Normal" : "Special"} Client`
              : "Delete Client"
          }
          description={
            deleteError ||
            (selectedClient
              ? `Are you sure you want to delete "${selectedClient.firstName} ${selectedClient.lastName}"? This action cannot be undone.`
              : "Are you sure you want to delete this client? This action cannot be undone.")
          }
          confirmText={
            selectedClient
              ? `Delete ${selectedClient.clientType === CLIENT_TYPES.NORMAL ? "Normal" : "Special"} Client`
              : "Delete"
          }
          isLoading={deleteClientMutation.isPending}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}
