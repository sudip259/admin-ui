"use client"

import { useState } from "react"
import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus, UsersRound } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { clientsFormSchema } from "../schemas/client.schema"
import { CLIENT_TYPES } from "@/features/clients/constants/client-type.constants"
import { useCreateClients, useUpdateClient } from "../queries/client.mutations"
import type {
  Client,
  ClientFormValues,
  ClientsFormValues,
} from "../types/ui-types"
import { ClientFormCard } from "./client-form-card"

interface ClientFormDialogBaseProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

type ClientFormDialogProps = ClientFormDialogBaseProps &
  (
    | {
        mode: "create"
        onCreate: (clients: Client[]) => void
      }
    | {
        mode: "edit"
        client: Client
      }
  )

function RequiredMark() {
  return (
    <span aria-hidden="true" className="ml-1 text-destructive">
      *
    </span>
  )
}

const createEmptyClient = (): ClientFormValues => ({
  firstName: "",
  lastName: "",
  gender: "female",
  clientType: CLIENT_TYPES.NORMAL,
  fileName: "",
  fileType: "",
  fileSize: 0,
  profileImage: null,
})

const getClientFormValues = (client: Client): ClientFormValues => ({
  firstName: client.firstName,
  lastName: client.lastName,
  gender: client.gender,
  clientType: client.clientType,
  fileName: client.fileName,
  fileType: "",
  fileSize: 0,
  profileImage: null,
})

export function ClientFormDialog(props: ClientFormDialogProps) {
  const { open, onOpenChange } = props
  const client = props.mode === "edit" ? props.client : null
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [createError, setCreateError] = useState("")
  const [collapsedClientCards, setCollapsedClientCards] = useState<string[]>([])
  const createClientsMutation = useCreateClients()
  const updateClientMutation = useUpdateClient()
  const isCreating = createClientsMutation.isPending
  const isUpdating = updateClientMutation.isPending
  const isSubmitting = isCreating || isUpdating
  const isEditing = props.mode === "edit"
  const isOpen = typeof open === "boolean" ? open : isDialogOpen

  const clientForm = useForm<ClientsFormValues>({
    resolver: zodResolver(clientsFormSchema),
    defaultValues: {
      clients: [client ? getClientFormValues(client) : createEmptyClient()],
    },
  })

  const {
    fields: clientFields,
    append: appendClient,
    remove: removeClient,
  } = useFieldArray({
    control: clientForm.control,
    name: "clients",
  })
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isSubmitting) return
    if (nextOpen) {
      clientForm.reset({
        clients: [client ? getClientFormValues(client) : createEmptyClient()],
      })
      setCollapsedClientCards([])
      setCreateError("")
    }
    if (typeof open !== "boolean") setIsDialogOpen(nextOpen)
    if (onOpenChange) onOpenChange(nextOpen)
  }

  const closeDialogAfterSave = () => {
    if (typeof open !== "boolean") setIsDialogOpen(false)
    if (onOpenChange) onOpenChange(false)
  }

  const selectProfileImage = (clientIndex: number, selectedFile: File) => {
    clientForm.setValue(`clients.${clientIndex}.fileName`, selectedFile.name)
    clientForm.setValue(`clients.${clientIndex}.fileType`, selectedFile.type)
    clientForm.setValue(`clients.${clientIndex}.fileSize`, selectedFile.size)
    clientForm.setValue(`clients.${clientIndex}.profileImage`, selectedFile, {
      shouldValidate: true,
    })
  }

  const resetAfterSave = () => {
    clientForm.reset({ clients: [createEmptyClient()] })
    setCollapsedClientCards([])
    closeDialogAfterSave()
  }

  const handleSubmit = clientForm.handleSubmit(({ clients: clientsToSave }) => {
    setCreateError("")

    if (props.mode === "edit") {
      const clientToSave = clientsToSave[0]
      if (!clientToSave) return

      updateClientMutation.mutate(
        { id: props.client.id, client: clientToSave },
        {
          onSuccess: closeDialogAfterSave,
          onError: (error) => {
            setCreateError(error.message || "Unable to update client.")
          },
        }
      )
      return
    }

    const onCreate = props.onCreate
    createClientsMutation.mutate(clientsToSave, {
      onSuccess: (createdClients) => {
        onCreate(createdClients)
        resetAfterSave()
      },
      onError: (error) => {
        setCreateError(error.message || "Unable to create clients.")
      },
    })
  })

  const addClient = () => {
    setCollapsedClientCards(clientFields.map((clientField) => clientField.id))
    appendClient(createEmptyClient(), { shouldFocus: false })
  }

  return (
    <>
      {!isEditing && (
        <Button type="button" onClick={() => handleOpenChange(true)}>
          <Plus className="size-4" />
          Add clients
        </Button>
      )}
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden p-0 sm:max-w-3xl">
          <DialogHeader className="shrink-0 border-b px-6 py-5">
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <UsersRound className="size-5" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <DialogTitle className="text-lg">
                  {isEditing
                    ? `Edit ${client && client.clientType === CLIENT_TYPES.SPECIAL ? "Special" : "Normal"} Client`
                    : "Add clients"}
                </DialogTitle>
                <DialogDescription>
                  {isEditing
                    ? "Update the client's profile and contact details."
                    : "Create one client or add several in a single step."}
                </DialogDescription>
                {!isEditing && (
                  <p className="pt-1 text-xs text-muted-foreground">
                    <RequiredMark /> Required fields
                  </p>
                )}
              </div>
              {!isEditing && (
                <Badge variant="secondary" className="shrink-0">
                  {clientFields.length}{" "}
                  {clientFields.length === 1 ? "client" : "clients"}
                </Badge>
              )}
            </div>
          </DialogHeader>

          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col overflow-hidden"
            noValidate
          >
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-6 py-5">
              {clientFields.map((clientField, clientIndex) => {
                const isCollapsed = collapsedClientCards.includes(
                  clientField.id
                )

                return (
                  <ClientFormCard
                    key={clientField.id}
                    control={clientForm.control}
                    clientId={clientField.id}
                    clientIndex={clientIndex}
                    clientCount={clientFields.length}
                    isCollapsed={isCollapsed}
                    isEditing={isEditing}
                    isSubmitting={isSubmitting}
                    onToggleCollapse={() =>
                      setCollapsedClientCards((current) =>
                        isCollapsed
                          ? current.filter((id) => id !== clientField.id)
                          : [...current, clientField.id]
                      )
                    }
                    onRemove={() => {
                      setCollapsedClientCards((current) =>
                        current.filter((id) => id !== clientField.id)
                      )
                      removeClient(clientIndex)
                    }}
                    onFileSelected={(selectedFile) =>
                      selectProfileImage(clientIndex, selectedFile)
                    }
                    // Keep invalid selections in form state so schema validation can show the error.
                    onInvalidFile={(selectedFile) =>
                      selectProfileImage(clientIndex, selectedFile)
                    }
                  />
                )
              })}
            </div>

            {createError && (
              <p
                className="shrink-0 px-6 pb-2 text-sm text-destructive"
                role="alert"
              >
                {createError}
              </p>
            )}

            <div className="sticky bottom-0 flex shrink-0 items-center justify-between gap-3 border-t bg-popover/95 px-6 py-4 backdrop-blur">
              {!isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  className="shrink-0"
                  disabled={isSubmitting}
                  onClick={addClient}
                >
                  <Plus className="size-4" />
                  Add client
                </Button>
              )}
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => handleOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isCreating
                    ? "Creating..."
                    : isEditing
                      ? "Save changes"
                      : `Add ${clientFields.length} ${clientFields.length === 1 ? "client" : "clients"}`}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
