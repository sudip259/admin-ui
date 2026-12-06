"use client"

import type { HTMLInputTypeAttribute, ReactNode } from "react"
import {
  useController,
  type Control,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface RHFInputProps<FormValues extends FieldValues> {
  control: Control<FormValues>
  name: FieldPathByValue<FormValues, string>
  label: string
  id?: string
  type?: HTMLInputTypeAttribute
  placeholder?: string
  autoComplete?: string
  required?: boolean
  disabled?: boolean
  className?: string
  endAdornment?: ReactNode
}

export function RHFInput<FormValues extends FieldValues>({
  control,
  name,
  label,
  id = String(name).replaceAll(".", "-"),
  type = "text",
  placeholder,
  autoComplete,
  required = false,
  disabled = false,
  className,
  endAdornment,
}: RHFInputProps<FormValues>) {
  const { field: inputField, fieldState: inputState } = useController({
    control,
    name,
  })

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </Label>
      <div className={endAdornment ? "relative" : undefined}>
        <Input
          {...inputField}
          id={id}
          type={type}
          value={inputField.value || ""}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(inputState.error)}
          aria-required={required}
          className={`${className ?? ""} ${endAdornment ? "pr-11" : ""}`}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 right-3 flex items-center">
            {endAdornment}
          </div>
        )}
      </div>
      {inputState.error?.message && (
        <p className="text-xs text-destructive" role="alert">
          {inputState.error.message}
        </p>
      )}
    </div>
  )
}
