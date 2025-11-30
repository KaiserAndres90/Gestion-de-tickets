"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { TicketList } from "@/components/ticket-list"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function TicketsPage() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const loadData = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (!user) {
          router.push("/auth/login")
          return
        }

        // Obtener perfil
        const { data: profileData } = await supabase.from("profiles").select("*").eq("id", user.id).single()

        setProfile(profileData)

        // Obtener tickets del usuario
        const { data: ticketsData } = await supabase
          .from("tickets")
          .select("*")
          .or(`created_by.eq.${user.id},assigned_to.eq.${user.id}`)
          .order("created_at", { ascending: false })

        setTickets(ticketsData || [])
      } catch (err) {
        console.error("Error:", err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar role={profile?.role} />
      <main className="flex-1 p-6">
        <div className="max-w-6xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold">Mis Tickets</h1>
              <p className="text-muted-foreground">Administra todos tus tickets de soporte</p>
            </div>
            <Link href="/tickets/new">
              <Button>Crear Nuevo Ticket</Button>
            </Link>
          </div>

          <TicketList tickets={tickets} isLoading={loading} />
        </div>
      </main>
    </div>
  )
}
