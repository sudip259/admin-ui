import { z } from "zod"

import { CLIENT_TYPES } from "@/features/clients/constants/client-type.constants"

const allowedImageTypes = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
])

export const clientSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(50, "First name cannot exceed 50 characters"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(50, "Last name cannot exceed 50 characters"),
  gender: z.enum(["female", "male", "other"]),
  clientType: z.enum(CLIENT_TYPES),
  fileName: z.string(),
  fileType: z.string(),
  fileSize: z.number().nonnegative(),
  profileImage: z
    .custom<File | null>((value) => value === null || value instanceof File)
    .refine(
      (value) =>
        value === null || allowedImageTypes.has(value.type.toLowerCase()),
      "Choose a JPEG, PNG, GIF, WebP, or AVIF image."
    ),
})

export const clientsFormSchema = z.object({
  clients: z
    .array(clientSchema)
    .min(1, "Add at least one client.")
    .max(10, "You can only add up to 10 clients at a time."),
})
