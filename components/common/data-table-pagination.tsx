"use client"

import type { Table as TanStackTable } from "@tanstack/react-table"

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface DataTablePaginationProps<TData> {
  table: TanStackTable<TData>
  totalRows: number
  isLoading: boolean
}

const PAGE_SIZE_OPTIONS = [10, 25, 50]

export function DataTablePagination<TData>({
  table,
  totalRows,
  isLoading,
}: DataTablePaginationProps<TData>) {
  const { pageIndex, pageSize } = table.getState().pagination
  const firstRow = totalRows === 0 ? 0 : pageIndex * pageSize + 1
  const lastRow = Math.min((pageIndex + 1) * pageSize, totalRows)
  const canGoToPreviousPage = table.getCanPreviousPage() && !isLoading
  const canGoToNextPage = table.getCanNextPage() && !isLoading
  const previousDisabledClass = canGoToPreviousPage
    ? ""
    : "pointer-events-none opacity-50"
  const nextDisabledClass = canGoToNextPage
    ? ""
    : "pointer-events-none opacity-50"

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t p-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>Rows per page</span>
        <Select
          value={String(pageSize)}
          onValueChange={(value) => table.setPageSize(Number(value))}
        >
          <SelectTrigger className="w-20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZE_OPTIONS.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span>
          {firstRow}–{lastRow} of {totalRows}
        </span>
      </div>

      <Pagination className="mx-0 w-auto justify-end">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              aria-disabled={!canGoToPreviousPage}
              tabIndex={canGoToPreviousPage ? 0 : -1}
              className={previousDisabledClass}
              onClick={(event) => {
                event.preventDefault()
                if (canGoToPreviousPage) table.previousPage()
              }}
            />
          </PaginationItem>
          <PaginationItem>
            <span className="px-2 text-sm text-muted-foreground">
              Page {pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
            </span>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              href="#"
              aria-disabled={!canGoToNextPage}
              tabIndex={canGoToNextPage ? 0 : -1}
              className={nextDisabledClass}
              onClick={(event) => {
                event.preventDefault()
                if (canGoToNextPage) table.nextPage()
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
