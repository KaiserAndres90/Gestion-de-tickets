// SERVER ACTIONS: Operaciones seguras del servidor
// Ejecutan en el servidor, no exponen lógica al cliente

"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

// Tipo para el resultado de acciones
interface ActionResult<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export async function createTicketAction(
  title: string,
  description: string,
  priority: "low" | "medium" | "high" | "urgent" = "medium",
): Promise<ActionResult<any>> {
  try {
    const supabase = await createClient()

    // Obtener usuario
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return { success: false, error: "No autenticado" }
    }

    // Validar entrada
    if (!title?.trim() || !description?.trim()) {
      return { success: false, error: "Título y descripción son requeridos" }
    }

    // Insertar
    const { data: ticket, error } = await supabase
      .from("tickets")
      .insert({
        title: title.trim(),
        description: description.trim(),
        priority,
        created_by: user.id,
        status: "open",
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Database error:", error)
      return { success: false, error: "Error al crear ticket" }
    }

    // Revalidar cache
    revalidatePath("/tickets")
    revalidatePath("/dashboard")

    return {
      success: true,
      data: ticket,
      message: "Ticket creado exitosamente",
    }
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return { success: false, error: "Error del servidor" }
  }
}

export async function updateTicketAction(
  id: string,
  updates: {
    status?: string
    priority?: string
    assigned_to?: string
  },
): Promise<ActionResult<any>> {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return { success: false, error: "No autenticado" }
    }

    // Verificar permisos
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (profile?.role !== "admin" && profile?.role !== "agent") {
      return { success: false, error: "No tiene permisos" }
    }

    // Construir actualización
    const updateData: any = { ...updates }
    if (updates.status === "resolved") {
      updateData.resolved_at = new Date().toISOString()
    }
    updateData.updated_at = new Date().toISOString()

    const { data: ticket, error } = await supabase.from("tickets").update(updateData).eq("id", id).select().single()

    if (error) {
      return { success: false, error: "Error al actualizar" }
    }

    revalidatePath(`/tickets/${id}`)
    revalidatePath("/tickets")

    return {
      success: true,
      data: ticket,
      message: "Ticket actualizado",
    }
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return { success: false, error: "Error del servidor" }
  }
}

export async function addCommentAction(ticketId: string, comment: string): Promise<ActionResult<any>> {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return { success: false, error: "No autenticado" }
    }

    if (!comment?.trim()) {
      return { success: false, error: "El comentario no puede estar vacío" }
    }

    // Insertar comentario
    const { data: newComment, error } = await supabase
      .from("ticket_comments")
      .insert({
        ticket_id: ticketId,
        user_id: user.id,
        comment: comment.trim(),
      })
      .select("*, profiles!ticket_comments_user_id_fkey(full_name, email)")
      .single()

    if (error) {
      return { success: false, error: "Error al crear comentario" }
    }

    // Actualizar timestamp del ticket
    await supabase.from("tickets").update({ updated_at: new Date().toISOString() }).eq("id", ticketId)

    revalidatePath(`/tickets/${ticketId}`)

    return {
      success: true,
      data: newComment,
      message: "Comentario añadido",
    }
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return { success: false, error: "Error del servidor" }
  }
}

export async function deleteTicketAction(id: string): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return { success: false, error: "No autenticado" }
    }

    // Verificar que sea admin
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (profile?.role !== "admin") {
      return { success: false, error: "Solo admins pueden eliminar" }
    }

    const { error } = await supabase.from("tickets").delete().eq("id", id)

    if (error) {
      return { success: false, error: "Error al eliminar" }
    }

    revalidatePath("/tickets")
    revalidatePath("/dashboard")

    return {
      success: true,
      message: "Ticket eliminado",
    }
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return { success: false, error: "Error del servidor" }
  }
}
