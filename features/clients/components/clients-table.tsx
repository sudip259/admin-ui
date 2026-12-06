import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  flexRender,
  type ColumnDef,
  type Row,
  type Table as ReactTable,
} from "@tanstack/react-table"
import type { Client } from "@/features/clients/types/ui-types"

type ClientsTableProps = {
  table: ReactTable<Client>
  columns: ColumnDef<Client>[]
  rows: Row<Client>[]
  isFetching: boolean
  isError: boolean
  search: string
}

export default function ClientsTable({
  table,
  columns,
  rows,
  isFetching,
  isError,
  search,
}: ClientsTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder ||
                    flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>

        <TableBody>
          {isFetching && (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-32 text-center text-muted-foreground"
              >
                Loading clients...
              </TableCell>
            </TableRow>
          )}
          {!isFetching && isError && (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-32 text-center text-destructive"
              >
                Failed to load clients.
              </TableCell>
            </TableRow>
          )}
          {!isFetching &&
            !isError &&
            Boolean(rows.length) &&
            rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          {!isFetching && !isError && !rows.length && (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-32 text-center text-muted-foreground"
              >
                {search ? "No clients match your search." : "No clients found."}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
