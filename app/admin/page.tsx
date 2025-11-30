import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default async function AdminPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Verificar si es admin
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "admin" && profile?.role !== "agent") {
    redirect("/dashboard")
  }

  // Obtener estadísticas
  const { data: allTickets } = await supabase.from("tickets").select("status, priority")

  const { count: totalUsers } = await supabase.from("profiles").select("*", { count: "exact", head: true })

  const stats = {
    totalTickets: allTickets?.length || 0,
    openTickets: allTickets?.filter((t) => t.status === "open").length || 0,
    inProgressTickets: allTickets?.filter((t) => t.status === "in_progress").length || 0,
    resolvedTickets: allTickets?.filter((t) => t.status === "resolved").length || 0,
    urgentTickets: allTickets?.filter((t) => t.priority === "urgent").length || 0,
    totalUsers: totalUsers || 0,
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar role={profile?.role} />
      <main className="flex-1 p-6">
        <div className="max-w-6xl">
          <h1 className="text-3xl font-bold mb-2">Panel de Administración</h1>
          <p className="text-muted-foreground mb-6">Gestión central del sistema</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Total de Tickets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalTickets}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Tickets Abiertos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">{stats.openTickets}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">En Progreso</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">{stats.inProgressTickets}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Resueltos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{stats.resolvedTickets}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Urgentes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">{stats.urgentTickets}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalUsers}</div>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Estadísticas del Sistema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Tickets por Estado</span>
                </div>
                <div className="bg-muted p-4 rounded-md text-sm space-y-1">
                  <p>Abiertos: {stats.openTickets}</p>
                  <p>En Progreso: {stats.inProgressTickets}</p>
                  <p>Resueltos: {stats.resolvedTickets}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
