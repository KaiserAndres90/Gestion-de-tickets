import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Obtener perfil del usuario
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Obtener estadísticas de tickets
  const { data: tickets } = await supabase
    .from("tickets")
    .select("status")
    .or(`created_by.eq.${user.id},assigned_to.eq.${user.id}`)

  const stats = {
    open: tickets?.filter((t) => t.status === "open").length || 0,
    inProgress: tickets?.filter((t) => t.status === "in_progress").length || 0,
    resolved: tickets?.filter((t) => t.status === "resolved").length || 0,
    total: tickets?.length || 0,
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar role={profile?.role} />
      <main className="flex-1 p-6">
        <div className="max-w-6xl">
          <h1 className="text-3xl font-bold mb-2">Bienvenido, {profile?.full_name || "Usuario"}</h1>
          <p className="text-muted-foreground mb-6">Sistema de Tickets de Soporte Interno</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Tickets Abiertos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.open}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">En Progreso</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.inProgress}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Resueltos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.resolved}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Total</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.total}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Información del Sistema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p>
                <strong>Email:</strong> {user.email}
              </p>
              <p>
                <strong>Rol:</strong> {profile?.role || "usuario"}
              </p>
              <p>
                <strong>Miembro desde:</strong> {new Date(profile?.created_at).toLocaleDateString("es-ES")}
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
