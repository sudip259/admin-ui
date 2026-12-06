"use client"

import { ImagePlus } from "lucide-react"
import {
  useController,
  useWatch,
  type Control,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const ALLOWED_IMAGE_TYPES = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
])

interface RHFPhotoUploadProps<FormValues extends FieldValues> {
  control: Control<FormValues>
  name: FieldPathByValue<FormValues, File | null>
  fileNameField: FieldPathByValue<FormValues, string>
  fileTypeField: FieldPathByValue<FormValues, string>
  fileSizeField: FieldPathByValue<FormValues, number>
  label?: string
  onFileSelected: (selectedFile: File) => void
  onInvalidFile: (selectedFile: File) => void
}

const formatFileSize = (size: number) => {
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

export function RHFPhotoUpload<FormValues extends FieldValues>({
  control,
  name,
  fileNameField,
  fileTypeField,
  fileSizeField,
  label = "Profile photo",
  onFileSelected,
  onInvalidFile,
}: RHFPhotoUploadProps<FormValues>) {
  const { fieldState: photoState } = useController({
    control,
    name,
  })
  const fileName = useWatch({ control, name: fileNameField }) || ""
  const fileType = useWatch({ control, name: fileTypeField }) || ""
  const fileSize = useWatch({ control, name: fileSizeField }) || 0
  const id = String(name).replaceAll(".", "-")
  const photoError = photoState.error && photoState.error.message
  const fileDetails = [
    fileType,
    fileSize > 0 ? formatFileSize(fileSize) : "",
  ].filter(Boolean)

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileInput = event.currentTarget
    const selectedFile = fileInput.files && fileInput.files.item(0)
    fileInput.value = ""
    if (!selectedFile) return

    if (!ALLOWED_IMAGE_TYPES.has(selectedFile.type.toLowerCase())) {
      onInvalidFile(selectedFile)
      return
    }

    onFileSelected(selectedFile)
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}{" "}
        <span className="font-normal text-muted-foreground">(optional)</span>
      </Label>
      <Input
        id={id}
        type="file"
        accept="image/avif,image/gif,image/jpeg,image/png,image/webp"
        className="peer sr-only"
        onChange={handleChange}
        aria-label={`Choose ${label.toLowerCase()}`}
        aria-invalid={Boolean(photoError)}
      />
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed bg-muted/20 p-4 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 hover:border-primary/50 hover:bg-muted/40"
      >
        <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <ImagePlus className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">
            {fileName || `Choose ${label.toLowerCase()}`}
          </span>
          <span className="mt-1 block text-xs text-muted-foreground">
            {fileName
              ? fileDetails.length
                ? fileDetails.join(" · ")
                : "Current profile photo"
              : "Select an image from your device"}
          </span>
        </span>
        <span className="shrink-0 text-xs font-medium text-primary">
          {fileName ? "Change file" : "Choose file"}
        </span>
      </label>
      {photoError && (
        <p className="text-xs text-destructive" role="alert">
          {photoError}
        </p>
      )}
    </div>
  )
}
