"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([])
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

        // Obtener perfil actual
        const { data: profileData } = await supabase.from("profiles").select("*").eq("id", user.id).single()

        setProfile(profileData)

        // Si no es admin, redirigir
        if (profileData?.role !== "admin" && profileData?.role !== "agent") {
          router.push("/dashboard")
          return
        }

        // Obtener todos los usuarios
        const { data: usersData } = await supabase
          .from("profiles")
          .select("*")
          .order("created_at", { ascending: false })

        setUsers(usersData || [])
      } catch (err) {
        console.error("Error:", err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const { error } = await supabase.from("profiles").update({ role: newRole }).eq("id", userId)

      if (error) throw error

      setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)))
    } catch (err) {
      console.error("Error:", err)
    }
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800"
      case "agent":
        return "bg-blue-100 text-blue-800"
      case "user":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) return <div>Cargando...</div>

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar role={profile?.role} />
      <main className="flex-1 p-6">
        <div className="max-w-6xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold">Gestionar Usuarios</h1>
              <p className="text-muted-foreground">Total: {users.length} usuarios</p>
            </div>
            <Link href="/admin">
              <Button variant="outline">Volver al Admin</Button>
            </Link>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-4 font-semibold">Email</th>
                      <th className="text-left py-2 px-4 font-semibold">Nombre</th>
                      <th className="text-left py-2 px-4 font-semibold">Rol</th>
                      <th className="text-left py-2 px-4 font-semibold">Miembro desde</th>
                      <th className="text-left py-2 px-4 font-semibold">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b hover:bg-muted">
                        <td className="py-3 px-4">{user.email}</td>
                        <td className="py-3 px-4">{user.full_name || "-"}</td>
                        <td className="py-3 px-4">
                          <Badge className={getRoleBadgeColor(user.role)}>{user.role}</Badge>
                        </td>
                        <td className="py-3 px-4">{new Date(user.created_at).toLocaleDateString("es-ES")}</td>
                        <td className="py-3 px-4">
                          <select
                            value={user.role}
                            onChange={(e) => handleRoleChange(user.id, e.target.value)}
                            className="text-sm p-1 border rounded"
                          >
                            <option value="user">Usuario</option>
                            <option value="agent">Agente</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
