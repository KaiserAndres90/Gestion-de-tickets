// API ROUTE: GET/POST /api/tickets/[id]/comments
// Gestión de comentarios en tickets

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

    // Obtener comentarios
    const { data: comments, error } = await supabase
      .from("ticket_comments")
      .select(
        `
        id,
        comment,
        created_at,
        user_id,
        profiles!ticket_comments_user_id_fkey(full_name, email)
      `,
      )
      .eq("ticket_id", id)
      .order("created_at", { ascending: true })

    if (error) {
      return NextResponse.json({ error: "Error al obtener comentarios" }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: comments })
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { comment } = body

    // Validar
    if (!comment || comment.trim().length === 0) {
      return NextResponse.json({ error: "El comentario no puede estar vacío" }, { status: 400 })
    }

    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    // Insertar comentario
    const { data: newComment, error } = await supabase
      .from("ticket_comments")
      .insert({
        ticket_id: id,
        user_id: user.id,
        comment: comment.trim(),
      })
      .select("*, profiles!ticket_comments_user_id_fkey(full_name, email)")
      .single()

    if (error) {
      return NextResponse.json({ error: "Error al crear comentario" }, { status: 500 })
    }

    // Actualizar timestamp del ticket
    await supabase.from("tickets").update({ updated_at: new Date().toISOString() }).eq("id", id)

    return NextResponse.json(
      {
        success: true,
        data: newComment,
        message: "Comentario añadido",
      },
      { status: 201 },
    )
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
