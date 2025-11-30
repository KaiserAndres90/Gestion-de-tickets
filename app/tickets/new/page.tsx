"use client"

import type React from "react"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Sidebar } from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"

export default function NewTicketPage() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState("medium")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No autenticado")

      const { error: insertError } = await supabase.from("tickets").insert({
        title,
        description,
        priority,
        created_by: user.id,
        status: "open",
      })

      if (insertError) throw insertError
      router.push("/tickets")
    } catch (err: any) {
      setError(err.message || "Error al crear el ticket")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-6">
        <div className="max-w-2xl">
          <div className="mb-6">
            <Link href="/tickets">
              <Button variant="ghost" className="mb-4">
                {"< Atrás"}
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">Crear Nuevo Ticket</h1>
          </div>

          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="p-3 bg-destructive/10 text-destructive rounded-md">{error}</div>}

                <div>
                  <label className="text-sm font-medium">Título</label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Resumen del problema"
                    required
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Descripción</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe el problema en detalle..."
                    className="w-full min-h-32 p-2 border rounded-md"
                    required
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Prioridad</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full p-2 border rounded-md"
                    disabled={loading}
                  >
                    <option value="low">Baja</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta</option>
                    <option value="urgent">Urgente</option>
                  </select>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={loading}>
                    {loading ? "Creando..." : "Crear Ticket"}
                  </Button>
                  <Link href="/tickets">
                    <Button type="button" variant="outline">
                      Cancelar
                    </Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
