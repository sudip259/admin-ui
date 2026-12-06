"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { Button } from "@/components/ui/button"
import { RHFInput } from "@/components/common/rhf/rhf-input"
import { RHFSelect } from "@/components/common/rhf/rhf-select"
import { ROLES } from "@/features/auth/constants/role.constants"

import { useCreateUser, useUpdateUser } from "../queries/user.mutations"
import { userSchema } from "../schemas/user.schema"
import type { UserFormValues } from "../types/ui-types"
import type { User } from "../types/ui-types"

interface UserFormDialogProps {
  user?: User
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function UserFormDialog({
  user,
  open,
  onOpenChange,
}: UserFormDialogProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const createUserMutation = useCreateUser()
  const updateUserMutation = useUpdateUser()
  const isEditing = Boolean(user)
  const isOpen = typeof open === "boolean" ? open : isDialogOpen
  const isPending = createUserMutation.isPending || updateUserMutation.isPending

  const userForm = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: user?.username ?? "",
      role: user?.role ?? ROLES.ADMIN,
      password: "",
    },
  })

  const { handleSubmit } = userForm

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isPending) return
    if (nextOpen) {
      userForm.reset({
        name: user?.username ?? "",
        role: user?.role ?? ROLES.ADMIN,
        password: "",
      })
      setSubmitError("")
    }
    if (typeof open !== "boolean") setIsDialogOpen(nextOpen)
    onOpenChange?.(nextOpen)
  }

  const onSubmit = (userDetails: UserFormValues) => {
    setSubmitError("")
    if (user) {
      updateUserMutation.mutate(
        {
          id: user.id,
          payload: {
            username: userDetails.name,
            role: userDetails.role,
            ...(userDetails.password ? { password: userDetails.password } : {}),
          },
        },
        {
          onSuccess: () => handleOpenChange(false),
          onError: (error) =>
            setSubmitError(error.message || "Unable to update user."),
        }
      )
      return
    }

    if (!userDetails.password) {
      userForm.setError("password", {
        message: "Password is required when creating a user",
      })
      return
    }
    createUserMutation.mutate(
      {
        username: userDetails.name,
        role: userDetails.role,
        password: userDetails.password,
      },
      {
        onSuccess: () => handleOpenChange(false),
        onError: (error) =>
          setSubmitError(error.message || "Unable to create user."),
      }
    )
  }

  return (
    <>
      {!isEditing && (
        <Button type="button" onClick={() => handleOpenChange(true)}>
          Create User
        </Button>
      )}
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit User" : "Create User"}</DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Update the user's role and account details."
                : "Add a new user to your application."}
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            <RHFInput
              control={userForm.control}
              name="name"
              label="Username"
              placeholder="Enter username"
              required
            />
            <RHFSelect
              control={userForm.control}
              name="role"
              label="Role"
              required
              options={[
                { value: ROLES.ADMIN, label: "Admin" },
                { value: ROLES.SUPERADMIN, label: "Superadmin" },
              ]}
            />
            <RHFInput
              control={userForm.control}
              name="password"
              label={isEditing ? "New password" : "Password"}
              type="password"
              placeholder={
                isEditing
                  ? "Leave blank to keep current password"
                  : "Enter password"
              }
              required={!isEditing}
            />
            {submitError && (
              <p className="text-sm text-destructive" role="alert">
                {submitError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={isPending}>
                {isPending
                  ? isEditing
                    ? "Saving..."
                    : "Creating..."
                  : isEditing
                    ? "Save changes"
                    : "Create User"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
