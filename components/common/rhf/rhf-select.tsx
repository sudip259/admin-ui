"use client"

import {
  useController,
  type Control,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form"

import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface RHFSelectOption {
  value: string
  label: string
}

interface RHFSelectProps<FormValues extends FieldValues> {
  control: Control<FormValues>
  name: FieldPathByValue<FormValues, string>
  label: string
  options: RHFSelectOption[]
  id?: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
}

export function RHFSelect<FormValues extends FieldValues>({
  control,
  name,
  label,
  options,
  id = String(name).replaceAll(".", "-"),
  placeholder = "Select an option",
  required = false,
  disabled = false,
}: RHFSelectProps<FormValues>) {
  const { field: dropdownField, fieldState: dropdownState } = useController({
    control,
    name,
  })
  const selectedOptionLabel = options.find(
    (option) => option.value === dropdownField.value
  )?.label

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </Label>
      <Select
        value={dropdownField.value || ""}
        onValueChange={(value) => dropdownField.onChange(value)}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          aria-invalid={Boolean(dropdownState.error)}
          aria-required={required}
        >
          <SelectValue placeholder={placeholder}>
            {selectedOptionLabel}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {dropdownState.error?.message && (
        <p className="text-xs text-destructive" role="alert">
          {dropdownState.error.message}
        </p>
      )}
    </div>
  )
}
