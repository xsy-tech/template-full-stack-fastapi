import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Search } from "lucide-react"
import { Suspense, useState } from "react"

import { ItemsService } from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import { ListToolbar } from "@/components/Common/ListToolbar"
import { PageHeader } from "@/components/Common/PageHeader"
import AddItem from "@/components/Items/AddItem"
import { columns } from "@/components/Items/columns"
import PendingItems from "@/components/Pending/PendingItems"

type ItemsSearch = { q?: string; sort?: "oldest" | "title" }

function readSort(value: unknown): ItemsSearch["sort"] {
  return value === "oldest" || value === "title" ? value : undefined
}

export const Route = createFileRoute("/_layout/items")({
  component: Items,
  validateSearch: (search): ItemsSearch => ({
    q: typeof search.q === "string" ? search.q.trim().slice(0, 120) : undefined,
    sort: readSort(search.sort),
  }),
  head: () => ({
    meta: [
      {
        title: "条目 - FastAPI 模板",
      },
    ],
  }),
})

function ItemsTableContent({ q, sort }: ItemsSearch) {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const query = {
    q,
    sort,
    skip: pagination.pageIndex * pagination.pageSize,
    limit: pagination.pageSize,
  }
  const { data: items } = useSuspenseQuery({
    queryFn: async () => (await ItemsService.readItems({ query })).data,
    queryKey: ["items", query],
  })

  if (items.count === 0 && !q && pagination.pageIndex === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">暂无条目</h3>
        <p className="text-muted-foreground">添加条目以开始使用</p>
      </div>
    )
  }

  return (
    <DataTable
      columns={columns}
      data={items.data}
      rowCount={items.count}
      pagination={pagination}
      onPaginationChange={setPagination}
    />
  )
}

function Items() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const filterKey = JSON.stringify(search)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="条目"
        description="创建和管理条目"
        actions={<AddItem />}
      />
      <section
        aria-label="条目列表"
        className="overflow-hidden rounded-xl border bg-card"
      >
        <ListToolbar
          key={filterKey}
          keyword={search.q ?? ""}
          placeholder="搜索标题或描述"
          onSearch={(q, fields) =>
            navigate({
              search: { q: q || undefined, sort: readSort(fields.get("sort")) },
            })
          }
          onClear={
            search.q || search.sort ? () => navigate({ search: {} }) : undefined
          }
        >
          <select
            name="sort"
            aria-label="条目排序"
            className="h-8 rounded-md border bg-background px-2.5 text-sm"
            defaultValue={search.sort ?? ""}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          >
            <option value="">最新创建</option>
            <option value="oldest">最早创建</option>
            <option value="title">按标题排序</option>
          </select>
        </ListToolbar>
        <Suspense key={filterKey} fallback={<PendingItems />}>
          <ItemsTableContent {...search} />
        </Suspense>
      </section>
    </div>
  )
}
