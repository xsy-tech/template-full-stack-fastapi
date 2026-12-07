import { Appearance } from "@/components/Common/Appearance"
import { Logo } from "@/components/Common/Logo"
import { Footer } from "./Footer"

interface AuthLayoutProps {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col bg-muted/40">
      <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background px-5 sm:px-8">
        <Logo variant="full" className="h-5" asLink={false} />
        <Appearance />
      </header>
      <main className="grid flex-1 place-items-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-sm sm:p-8">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  )
}
