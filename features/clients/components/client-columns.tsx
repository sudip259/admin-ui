import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CLIENT_TYPES } from "@/features/clients/constants/client-type.constants"
import type { Client } from "@/features/clients/types/ui-types"
import type { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"

type CreateClientColumnsProps = {
  canManageClients: boolean
  onEdit: (client: Client) => void
  onDelete: (client: Client) => void
}

export function createClientColumns({
  canManageClients,
  onEdit,
  onDelete,
}: CreateClientColumnsProps): ColumnDef<Client>[] {
  const baseColumns: ColumnDef<Client>[] = [
    { accessorKey: "firstName", header: "First name" },
    { accessorKey: "lastName", header: "Last name" },
    {
      accessorKey: "createdByUsername",
      header: "Created by",
      cell: ({ row }) => row.original.createdByUsername ?? "—",
    },
    {
      accessorKey: "gender",
      header: "Gender",
      cell: ({ row }) => (
        <span className="capitalize">{row.original.gender}</span>
      ),
    },
    {
      accessorKey: "clientType",
      header: "Type",
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.clientType === CLIENT_TYPES.SPECIAL
              ? "default"
              : "secondary"
          }
        >
          {row.original.clientType === CLIENT_TYPES.SPECIAL
            ? "Special Client"
            : "Normal Client"}
        </Badge>
      ),
    },
    {
      accessorKey: "fileName",
      header: "Photo",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.fileName || (
          <span className="text-sm text-muted-foreground">No photo</span>
        ),
    },
  ]

  if (!canManageClients) return baseColumns

  return [
    ...baseColumns,
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => {
        if (row.original.clientType !== CLIENT_TYPES.NORMAL) return null

        return (
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Actions for ${row.original.firstName} ${row.original.lastName}`}
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(row.original)}>
                <Pencil className="mr-2 size-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => onDelete(row.original)}
              >
                <Trash2 className="mr-2 size-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
