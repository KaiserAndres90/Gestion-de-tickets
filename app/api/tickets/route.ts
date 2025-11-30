// API ROUTE: GET /api/tickets - Obtener tickets
// Backend: Route Handler seguro con autenticación

import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    // 1️⃣ Crear cliente del servidor
    const supabase = await createClient()

    // 2️⃣ Obtener usuario autenticado
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    // 3️⃣ Si no está autenticado, retornar 401
    if (authError || !user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    // 4️⃣ Obtener filtros de query parameters
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get("status")
    const priority = searchParams.get("priority")
    const assignedOnly = searchParams.get("assignedOnly") === "true"

    // 5️⃣ Construir query base
    let query = supabase.from("tickets").select(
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
        assigned_profiles:profiles!tickets_assigned_to_fkey(full_name, email)
      `,
    )

    // 6️⃣ Aplicar filtros
    if (assignedOnly) {
      query = query.eq("assigned_to", user.id)
    } else {
      query = query.or(`created_by.eq.${user.id},assigned_to.eq.${user.id}`)
    }

    if (status) {
      query = query.eq("status", status)
    }

    if (priority) {
      query = query.eq("priority", priority)
    }

    // 7️⃣ Ordenar por fecha descendente
    query = query.order("created_at", { ascending: false })

    // 8️⃣ Ejecutar query
    const { data: tickets, error } = await query

    // 9️⃣ Si hay error de DB, retornar 500
    if (error) {
      console.error("[v0] Database error:", error)
      return NextResponse.json({ error: "Error al obtener tickets" }, { status: 500 })
    }

    // 🔟 Retornar datos
    return NextResponse.json({
      success: true,
      data: tickets,
      count: tickets?.length || 0,
    })
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    // 1️⃣ Parsear JSON del request
    const body = await request.json()
    const { title, description, priority } = body

    // 2️⃣ Validar campos requeridos
    if (!title || !description) {
      return NextResponse.json({ error: "Título y descripción son requeridos" }, { status: 400 })
    }

    // 3️⃣ Validar prioridad
    const validPriorities = ["low", "medium", "high", "urgent"]
    if (priority && !validPriorities.includes(priority)) {
      return NextResponse.json({ error: "Prioridad inválida" }, { status: 400 })
    }

    // 4️⃣ Obtener usuario autenticado
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    // 5️⃣ Insertar ticket
    const { data: ticket, error } = await supabase
      .from("tickets")
      .insert({
        title,
        description,
        priority: priority || "medium",
        created_by: user.id,
        status: "open",
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Database error:", error)
      return NextResponse.json({ error: "Error al crear ticket" }, { status: 500 })
    }

    return NextResponse.json(
      {
        success: true,
        data: ticket,
        message: "Ticket creado exitosamente",
      },
      { status: 201 },
    )
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
