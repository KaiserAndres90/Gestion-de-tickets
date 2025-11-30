// API ROUTE: GET/PATCH/DELETE /api/tickets/[id]
// Operaciones sobre ticket específico

import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()

    // Verificar autenticación
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    // Obtener ticket con relaciones
    const { data: ticket, error } = await supabase
      .from("tickets")
      .select(
        `
        id,
        title,
        description,
        status,
        priority,
        created_by,
        assigned_to,
        created_at,
        updated_at,
        resolved_at,
        profiles!tickets_created_by_fkey(full_name, email),
        assigned_profiles:profiles!tickets_assigned_to_fkey(full_name, email),
        ticket_comments(
          id,
          comment,
          created_at,
          user_id,
          profiles!ticket_comments_user_id_fkey(full_name, email)
        )
      `,
      )
      .eq("id", id)
      .single()

    if (error) {
      return NextResponse.json({ error: "Ticket no encontrado" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: ticket })
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status, priority, assigned_to } = body

    // Validar valores
    if (status && !["open", "in_progress", "resolved", "closed"].includes(status)) {
      return NextResponse.json({ error: "Status inválido" }, { status: 400 })
    }

    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    // Obtener perfil del usuario
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    // Solo admin/agent pueden actualizar ciertos campos
    if ((status || priority || assigned_to) && profile?.role !== "admin" && profile?.role !== "agent") {
      return NextResponse.json({ error: "No tiene permisos para actualizar este ticket" }, { status: 403 })
    }

    // Construir objeto de actualización
    const updateData: any = {}
    if (status) updateData.status = status
    if (priority) updateData.priority = priority
    if (assigned_to) updateData.assigned_to = assigned_to

    // Si se resuelve, guardar la fecha
    if (status === "resolved") {
      updateData.resolved_at = new Date().toISOString()
    }

    updateData.updated_at = new Date().toISOString()

    // Actualizar
    const { data: ticket, error } = await supabase.from("tickets").update(updateData).eq("id", id).select().single()

    if (error) {
      return NextResponse.json({ error: "Error al actualizar ticket" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: ticket,
      message: "Ticket actualizado",
    })
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    // Solo admin puede eliminar
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Solo admins pueden eliminar tickets" }, { status: 403 })
    }

    const { error } = await supabase.from("tickets").delete().eq("id", id)

    if (error) {
      return NextResponse.json({ error: "Error al eliminar ticket" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: "Ticket eliminado",
    })
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
