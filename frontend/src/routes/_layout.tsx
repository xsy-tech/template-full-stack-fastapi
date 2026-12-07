import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useRouterState,
} from "@tanstack/react-router"
import { ChevronRight } from "lucide-react"

import AppSidebar from "@/components/Sidebar/AppSidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { isLoggedIn } from "@/hooks/useAuth"

export const Route = createFileRoute("/_layout")({
  component: Layout,
  beforeLoad: async () => {
    if (!isLoggedIn()) {
      throw redirect({
        to: "/login",
      })
    }
  },
})

const pageNames: Record<string, string> = {
  "/": "工作台",
  "/items": "条目",
  "/admin": "用户管理",
  "/settings": "账户设置",
}

function Layout() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const pageName = pageNames[pathname]

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-3 border-b bg-background px-4 sm:px-6">
          <SidebarTrigger className="-ml-1 size-8 text-muted-foreground" />
          <nav
            aria-label="当前位置"
            className="flex min-w-0 items-center gap-2 text-sm"
          >
            {pathname !== "/" && (
              <>
                <Link
                  to="/"
                  className="text-muted-foreground hover:text-foreground"
                >
                  工作台
                </Link>
                <ChevronRight
                  aria-hidden="true"
                  className="size-3.5 text-muted-foreground"
                />
              </>
            )}
            <span aria-current="page" className="truncate font-medium">
              {pageName}
            </span>
          </nav>
        </header>
        <div className="flex-1 px-4 pt-7 pb-10 sm:px-7 sm:pt-9 lg:px-10 lg:pt-11">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
