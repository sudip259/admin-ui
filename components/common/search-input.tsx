"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { useDebouncedCallback } from "use-debounce"

import { Input } from "@/components/ui/input"

interface SearchInputProps {
  onSearch: (value: string) => void
  placeholder?: string
  ariaLabel?: string
}

export function SearchInput({
  onSearch,
  placeholder = "Search...",
  ariaLabel = "Search",
}: SearchInputProps) {
  const [value, setValue] = useState("")
  const debouncedSearch = useDebouncedCallback(onSearch, 300)

  return (
    <div className="relative w-full sm:w-72">
      <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
          debouncedSearch(event.target.value)
        }}
        className="pl-9"
      />
    </div>
  )
}
