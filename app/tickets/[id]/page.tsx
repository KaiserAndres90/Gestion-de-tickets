"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Sidebar } from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

export default function TicketDetailPage() {
  const params = useParams()
  const ticketId = params.id as string
  const [ticket, setTicket] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [newComment, setNewComment] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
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

        // Obtener ticket
        const { data: ticketData } = await supabase.from("tickets").select("*").eq("id", ticketId).single()

        if (!ticketData) {
          router.push("/tickets")
          return
        }

        setTicket(ticketData)

        // Obtener comentarios
        const { data: commentsData } = await supabase
          .from("ticket_comments")
          .select("*, user_id(email)")
          .eq("ticket_id", ticketId)
          .order("created_at", { ascending: true })

        setComments(commentsData || [])
      } catch (err) {
        console.error("Error:", err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [ticketId])

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    setSubmitting(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No autenticado")

      const { error } = await supabase.from("ticket_comments").insert({
        ticket_id: ticketId,
        user_id: user.id,
        comment: newComment,
      })

      if (error) throw error

      setNewComment("")
      // Recargar comentarios
      const { data: updatedComments } = await supabase
        .from("ticket_comments")
        .select("*")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true })

      setComments(updatedComments || [])
    } catch (err) {
      console.error("Error:", err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusChange = async (newStatus: string) => {
    try {
      const { error } = await supabase.from("tickets").update({ status: newStatus }).eq("id", ticketId)

      if (error) throw error
      setTicket({ ...ticket, status: newStatus })
    } catch (err) {
      console.error("Error:", err)
    }
  }

  if (loading) return <div>Cargando...</div>
  if (!ticket) return <div>Ticket no encontrado</div>

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-blue-100 text-blue-800"
      case "in_progress":
        return "bg-purple-100 text-purple-800"
      case "resolved":
        return "bg-green-100 text-green-800"
      case "closed":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar role={profile?.role} />
      <main className="flex-1 p-6">
        <div className="max-w-4xl">
          <Link href="/tickets">
            <Button variant="ghost" className="mb-4">
              {"< Atrás"}
            </Button>
          </Link>

          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl">{ticket.title}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-2">ID: {ticket.id}</p>
                </div>
                <div className="flex gap-2">
                  <Badge className={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
                  <Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Descripción</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{ticket.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Creado:</p>
                  <p className="font-medium">{new Date(ticket.created_at).toLocaleDateString("es-ES")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Actualizado:</p>
                  <p className="font-medium">{new Date(ticket.updated_at).toLocaleDateString("es-ES")}</p>
                </div>
              </div>

              {(profile?.role === "admin" || profile?.role === "agent") && (
                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-2">Cambiar Estado</p>
                  <div className="flex gap-2 flex-wrap">
                    {["open", "in_progress", "resolved", "closed"].map((status) => (
                      <Button
                        key={status}
                        variant={ticket.status === status ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleStatusChange(status)}
                      >
                        {status}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comentarios</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleAddComment} className="space-y-2">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Añade un comentario..."
                  className="w-full min-h-24 p-2 border rounded-md"
                  disabled={submitting}
                />
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Enviando..." : "Enviar Comentario"}
                </Button>
              </form>

              <div className="space-y-3 pt-4">
                {comments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No hay comentarios aún</p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="p-3 bg-muted rounded-md">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium">{comment.user_id}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(comment.created_at).toLocaleDateString("es-ES")}
                        </p>
                      </div>
                      <p className="text-sm text-muted-foreground">{comment.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
