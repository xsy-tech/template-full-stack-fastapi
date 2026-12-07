import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import {
  ArrowRight,
  ChevronRight,
  CircleCheck,
  FileText,
  Layers,
  Settings,
  Users,
} from "lucide-react"

import { ItemsService, UsersService } from "@/client"
import { PageHeader } from "@/components/Common/PageHeader"
import AddItem from "@/components/Items/AddItem"
import { Button } from "@/components/ui/button"
import useAuth from "@/hooks/useAuth"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({
    meta: [
      {
        title: "仪表盘 - FastAPI 模板",
      },
    ],
  }),
})

function Dashboard() {
  const { user: currentUser } = useAuth()
  const isAdmin = currentUser?.is_superuser === true
  const items = useQuery({
    queryKey: ["items", "dashboard"],
    queryFn: async () =>
      (await ItemsService.readItems({ query: { limit: 5 } })).data,
  })
  const users = useQuery({
    queryKey: ["users", "dashboard"],
    queryFn: async () =>
      (await UsersService.readUsers({ query: { limit: 0 } })).data,
    enabled: isAdmin,
  })
  const activeUsers = useQuery({
    queryKey: ["users", "dashboard", "active"],
    queryFn: async () =>
      (await UsersService.readUsers({ query: { limit: 0, is_active: true } }))
        .data,
    enabled: isAdmin,
  })

  const stats = [
    {
      label: isAdmin ? "全部条目" : "我的条目",
      value: items.data?.count,
      icon: Layers,
      to: "/items",
      search: {},
    },
    ...(isAdmin
      ? [
          {
            label: "用户总数",
            value: users.data?.count,
            icon: Users,
            to: "/admin",
            search: {},
          },
          {
            label: "已启用账户",
            value: activeUsers.data?.count,
            icon: CircleCheck,
            to: "/admin",
            search: { status: "active" as const },
          },
        ]
      : []),
  ] as const

  return (
    <div className="space-y-8">
      <PageHeader
        title="工作台"
        description="欢迎回来！"
        actions={<AddItem />}
      />

      <section
        aria-label="数据概览"
        className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]"
      >
        {stats.map(({ label, value, icon: Icon, to, search }) => (
          <Link
            key={label}
            to={to}
            search={search}
            className="group block bg-card px-5 py-4 transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none sm:px-6 sm:py-5"
          >
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon aria-hidden="true" className="size-4" />
              <span>{label}</span>
              <ChevronRight
                aria-hidden="true"
                className="ml-auto size-4 opacity-65 transition-transform group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5"
              />
            </div>
            <div className="mt-2.5 text-[2rem] leading-none font-semibold tracking-tight tabular-nums">
              {value?.toLocaleString("zh-CN") ?? "—"}
            </div>
          </Link>
        ))}
      </section>

      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_16rem]">
        <section aria-labelledby="recent-items-heading" className="min-w-0">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h2 id="recent-items-heading" className="text-base font-semibold">
              最近创建的条目
            </h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/items">
                查看全部 <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
          </div>
          <div className="overflow-hidden rounded-xl border bg-card">
            {items.isPending && (
              <p className="p-5 text-sm text-muted-foreground">正在加载条目…</p>
            )}
            {items.isError && (
              <div
                className="flex items-center gap-3 p-5 text-sm"
                role="status"
              >
                条目加载失败
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void items.refetch()}
                >
                  重试
                </Button>
              </div>
            )}
            {items.data?.data.length === 0 && (
              <div className="grid min-h-40 place-content-center justify-items-center gap-2 px-5 py-8 text-center">
                <div className="mb-1 rounded-lg border bg-muted p-2.5 text-muted-foreground">
                  <FileText aria-hidden="true" className="size-5" />
                </div>
                <p className="text-sm font-medium">暂无条目</p>
                <p className="text-xs text-muted-foreground">
                  在工作台添加条目后，最近记录会显示在这里。
                </p>
              </div>
            )}
            {items.data && items.data.data.length > 0 && (
              <ul className="divide-y">
                {items.data.data.map((item) => (
                  <li key={item.id}>
                    <Link
                      to="/items"
                      search={{ q: item.title }}
                      className="flex min-w-0 items-center gap-3 px-5 py-3 hover:bg-muted/50 focus-visible:bg-muted/50"
                    >
                      <FileText
                        aria-hidden="true"
                        className="size-4 shrink-0 text-muted-foreground"
                      />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {item.title}
                      </span>
                      {item.created_at && (
                        <time
                          dateTime={item.created_at}
                          className="shrink-0 text-xs tabular-nums text-muted-foreground"
                        >
                          {new Date(item.created_at).toLocaleDateString(
                            "zh-CN",
                          )}
                        </time>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {currentUser && (
          <section
            aria-labelledby="workspace-account-heading"
            className="min-w-0"
          >
            <div className="mb-2.5 flex h-8 items-center">
              <h2
                id="workspace-account-heading"
                className="text-base font-semibold"
              >
                当前账户
              </h2>
            </div>
            <div className="overflow-hidden rounded-xl border bg-card">
              <div className="px-4 py-4">
                {currentUser.full_name && (
                  <p className="break-words text-sm font-medium">
                    {currentUser.full_name}
                  </p>
                )}
                <p className="break-all text-sm text-muted-foreground">
                  {currentUser.email}
                </p>
              </div>
              <Link
                to="/settings"
                className="flex items-center gap-2 border-t px-4 py-3 text-sm transition-colors hover:bg-muted focus-visible:bg-muted"
              >
                <Settings
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
                账户设置
                <ChevronRight
                  aria-hidden="true"
                  className="ml-auto size-4 text-muted-foreground"
                />
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
