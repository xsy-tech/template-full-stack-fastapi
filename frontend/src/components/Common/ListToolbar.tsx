import { Search } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface ListToolbarProps {
  keyword: string
  placeholder: string
  onSearch: (keyword: string, fields: FormData) => void
  onClear?: () => void
  children?: ReactNode
}

export function ListToolbar({
  keyword,
  placeholder,
  onSearch,
  onClear,
  children,
}: ListToolbarProps) {
  return (
    <search>
      <form
        className="flex flex-wrap items-center gap-2 border-b bg-card px-3 py-3 sm:px-4"
        onSubmit={(event) => {
          event.preventDefault()
          const fields = new FormData(event.currentTarget)
          const value = fields.get("q")
          onSearch(typeof value === "string" ? value.trim() : "", fields)
        }}
      >
        <div className="relative min-w-40 flex-1 sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            key={keyword}
            name="q"
            aria-label={placeholder}
            placeholder={placeholder}
            defaultValue={keyword}
            maxLength={120}
            className="h-8 bg-background pl-9"
          />
        </div>
        <Button variant="outline" size="sm" type="submit">
          搜索
        </Button>
        {children}
        {onClear && (
          <Button variant="ghost" size="sm" type="button" onClick={onClear}>
            清除筛选
          </Button>
        )}
      </form>
    </search>
  )
}
