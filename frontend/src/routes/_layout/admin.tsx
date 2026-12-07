import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute, redirect } from "@tanstack/react-router"
import { Suspense, useState } from "react"

import { type UserPublic, UsersService } from "@/client"
import AddUser from "@/components/Admin/AddUser"
import { columns, type UserTableData } from "@/components/Admin/columns"
import { DataTable } from "@/components/Common/DataTable"
import { ListToolbar } from "@/components/Common/ListToolbar"
import { PageHeader } from "@/components/Common/PageHeader"
import PendingUsers from "@/components/Pending/PendingUsers"
import useAuth from "@/hooks/useAuth"

type UsersSearch = {
  q?: string
  status?: "active" | "inactive"
  role?: "admin" | "member"
}

function readStatus(value: unknown): UsersSearch["status"] {
  return value === "active" || value === "inactive" ? value : undefined
}

function readRole(value: unknown): UsersSearch["role"] {
  return value === "admin" || value === "member" ? value : undefined
}

export const Route = createFileRoute("/_layout/admin")({
  component: Admin,
  validateSearch: (search): UsersSearch => ({
    q: typeof search.q === "string" ? search.q.trim().slice(0, 120) : undefined,
    status: readStatus(search.status),
    role: readRole(search.role),
  }),
  beforeLoad: async () => {
    const { data: user } = await UsersService.readUserMe()
    if (!user.is_superuser) {
      throw redirect({
        to: "/",
      })
    }
  },
  head: () => ({
    meta: [
      {
        title: "用户管理 - FastAPI 模板",
      },
    ],
  }),
})

function UsersTableContent({ q, status, role }: UsersSearch) {
  const { user: currentUser } = useAuth()
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const query = {
    q,
    is_active: status ? status === "active" : undefined,
    is_superuser: role ? role === "admin" : undefined,
    skip: pagination.pageIndex * pagination.pageSize,
    limit: pagination.pageSize,
  }
  const { data: users } = useSuspenseQuery({
    queryFn: async () => (await UsersService.readUsers({ query })).data,
    queryKey: ["users", query],
  })

  const tableData: UserTableData[] = users.data.map((user: UserPublic) => ({
    ...user,
    isCurrentUser: currentUser?.id === user.id,
  }))

  return (
    <DataTable
      columns={columns}
      data={tableData}
      rowCount={users.count}
      pagination={pagination}
      onPaginationChange={setPagination}
    />
  )
}

function Admin() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const filterKey = JSON.stringify(search)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="用户管理"
        description="管理用户账户与权限"
        actions={<AddUser />}
      />
      <section
        aria-label="用户列表"
        className="overflow-hidden rounded-xl border bg-card"
      >
        <ListToolbar
          key={filterKey}
          keyword={search.q ?? ""}
          placeholder="搜索姓名或邮箱"
          onSearch={(q, fields) =>
            navigate({
              search: {
                q: q || undefined,
                status: readStatus(fields.get("status")),
                role: readRole(fields.get("role")),
              },
            })
          }
          onClear={
            search.q || search.status || search.role
              ? () => navigate({ search: {} })
              : undefined
          }
        >
          <select
            name="status"
            aria-label="账户状态"
            className="h-8 rounded-md border bg-background px-2.5 text-sm"
            defaultValue={search.status ?? ""}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          >
            <option value="">全部状态</option>
            <option value="active">已启用</option>
            <option value="inactive">已停用</option>
          </select>
          <select
            name="role"
            aria-label="用户角色"
            className="h-8 rounded-md border bg-background px-2.5 text-sm"
            defaultValue={search.role ?? ""}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          >
            <option value="">全部角色</option>
            <option value="admin">超级管理员</option>
            <option value="member">普通用户</option>
          </select>
        </ListToolbar>
        <Suspense key={filterKey} fallback={<PendingUsers />}>
          <UsersTableContent {...search} />
        </Suspense>
      </section>
    </div>
  )
}
