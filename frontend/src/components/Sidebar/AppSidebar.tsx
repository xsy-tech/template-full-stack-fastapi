import { Link } from "@tanstack/react-router"
import { Layers, LayoutDashboard, UsersRound } from "lucide-react"

import { SidebarAppearance } from "@/components/Common/Appearance"
import { Logo } from "@/components/Common/Logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import useAuth from "@/hooks/useAuth"
import { type Item, Main } from "./Main"
import { User } from "./User"

const baseItems: Item[] = [
  { icon: LayoutDashboard, title: "工作台", path: "/" },
  { icon: Layers, title: "条目", path: "/items" },
]

export function AppSidebar() {
  const { user: currentUser } = useAuth()

  const items = currentUser?.is_superuser
    ? [...baseItems, { icon: UsersRound, title: "用户管理", path: "/admin" }]
    : baseItems

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex h-12 justify-center px-4 py-0 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <Link
          to="/"
          aria-label="FastAPI 工作台"
          className="flex w-fit items-center gap-2.5 rounded-sm text-foreground"
        >
          <Logo variant="icon" asLink={false} className="size-5" />
          <span className="text-[15px] font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
            FastAPI
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="pt-3">
        <Main items={items} />
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border pb-3">
        <SidebarAppearance />
        <User user={currentUser} />
      </SidebarFooter>
    </Sidebar>
  )
}

export default AppSidebar
