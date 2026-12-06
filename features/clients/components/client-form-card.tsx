"use client"

import { useWatch, type Control } from "react-hook-form"
import { ChevronDown, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { RHFInput } from "@/components/common/rhf/rhf-input"
import { RHFPhotoUpload } from "@/components/common/rhf/rhf-photo-upload"
import { RHFSelect } from "@/components/common/rhf/rhf-select"
import { CLIENT_TYPES } from "@/features/clients/constants/client-type.constants"

import type { ClientsFormValues } from "../types/ui-types"

interface ClientFormCardProps {
  control: Control<ClientsFormValues>
  clientId: string
  clientIndex: number
  clientCount: number
  isCollapsed: boolean
  isEditing: boolean
  isSubmitting: boolean
  onToggleCollapse: () => void
  onRemove: () => void
  onFileSelected: (file: File) => void
  onInvalidFile: (file: File) => void
}

function ClientCardSummary({
  control,
  clientIndex,
  isCollapsed,
}: Pick<ClientFormCardProps, "control" | "clientIndex" | "isCollapsed">) {
  const firstName = useWatch({
    control,
    name: `clients.${clientIndex}.firstName`,
  })
  const lastName = useWatch({
    control,
    name: `clients.${clientIndex}.lastName`,
  })
  const clientType = useWatch({
    control,
    name: `clients.${clientIndex}.clientType`,
  })
  const clientName = `${firstName || ""} ${lastName || ""}`.trim()

  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-medium">
        {clientName || `Client ${clientIndex + 1}`}
      </span>
      <span className="block text-xs text-muted-foreground">
        {clientType === CLIENT_TYPES.SPECIAL
          ? "Special client"
          : "Normal client"}
        {isCollapsed ? " · Details collapsed" : ""}
      </span>
    </span>
  )
}

export function ClientFormCard({
  control,
  clientId,
  clientIndex,
  clientCount,
  isCollapsed,
  isEditing,
  isSubmitting,
  onToggleCollapse,
  onRemove,
  onFileSelected,
  onInvalidFile,
}: ClientFormCardProps) {
  return (
    <fieldset
      aria-label={`Client ${clientIndex + 1} details`}
      disabled={isSubmitting}
      className="overflow-hidden rounded-xl border bg-card shadow-sm"
    >
      <div
        className={`flex items-center justify-between ${!isCollapsed ? "border-b" : ""}`}
      >
        <Button
          type="button"
          variant="ghost"
          className="h-auto min-w-0 flex-1 justify-start rounded-none px-4 py-3 text-left hover:bg-muted/40"
          aria-expanded={!isCollapsed}
          onClick={onToggleCollapse}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">
            {clientIndex + 1}
          </span>
          <ClientCardSummary
            control={control}
            clientIndex={clientIndex}
            isCollapsed={isCollapsed}
          />
          <ChevronDown
            className={`size-4 shrink-0 text-muted-foreground transition-transform ${isCollapsed ? "-rotate-90" : ""}`}
          />
        </Button>
        {!isEditing && clientCount > 1 && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="mr-3 text-muted-foreground hover:text-destructive"
            aria-label={`Remove client ${clientIndex + 1}`}
            onClick={onRemove}
          >
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>

      {!isCollapsed && (
        <div className="space-y-5 p-4 sm:p-5">
          <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
            <RHFInput
              control={control}
              name={`clients.${clientIndex}.firstName`}
              id={`firstName-${clientId}`}
              label="First name"
              placeholder="Enter first name"
              required
            />
            <RHFInput
              control={control}
              name={`clients.${clientIndex}.lastName`}
              id={`lastName-${clientId}`}
              label="Last name"
              placeholder="Enter last name"
              required
            />
            <RHFSelect
              control={control}
              name={`clients.${clientIndex}.gender`}
              id={`gender-${clientId}`}
              label="Gender"
              required
              options={[
                { value: "female", label: "Female" },
                { value: "male", label: "Male" },
                { value: "other", label: "Other" },
              ]}
            />
            <RHFSelect
              control={control}
              name={`clients.${clientIndex}.clientType`}
              id={`clientType-${clientId}`}
              label="Client type"
              required
              options={[
                { value: CLIENT_TYPES.NORMAL, label: "Normal Client" },
                { value: CLIENT_TYPES.SPECIAL, label: "Special Client" },
              ]}
            />
          </div>

          <RHFPhotoUpload
            control={control}
            name={`clients.${clientIndex}.profileImage`}
            fileNameField={`clients.${clientIndex}.fileName`}
            fileTypeField={`clients.${clientIndex}.fileType`}
            fileSizeField={`clients.${clientIndex}.fileSize`}
            onFileSelected={onFileSelected}
            onInvalidFile={onInvalidFile}
          />
        </div>
      )}
    </fieldset>
  )
}
