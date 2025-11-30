"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

interface SidebarProps {
  role?: string
}

export function Sidebar({ role }: SidebarProps) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border min-h-screen p-4 flex flex-col">
      <Link href="/dashboard" className="font-bold text-xl mb-6 hover:opacity-80">
        SoporteApp
      </Link>

      <nav className="flex-1 space-y-2">
        <Link href="/dashboard">
          <Button variant="ghost" className="w-full justify-start" size="lg">
            Dashboard
          </Button>
        </Link>

        <Link href="/tickets">
          <Button variant="ghost" className="w-full justify-start" size="lg">
            Mis Tickets
          </Button>
        </Link>

        <Link href="/tickets/new">
          <Button variant="default" className="w-full justify-start" size="lg">
            Crear Ticket
          </Button>
        </Link>

        {(role === "admin" || role === "agent") && (
          <>
            <hr className="my-4" />
            <Link href="/admin">
              <Button variant="ghost" className="w-full justify-start" size="lg">
                Panel Admin
              </Button>
            </Link>
            <Link href="/admin/users">
              <Button variant="ghost" className="w-full justify-start" size="lg">
                Gestionar Usuarios
              </Button>
            </Link>
          </>
        )}
      </nav>

      <Button onClick={handleLogout} variant="outline" className="w-full bg-transparent">
        Cerrar Sesión
      </Button>
    </aside>
  )
}
