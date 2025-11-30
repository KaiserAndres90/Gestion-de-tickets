// API ROUTE: GET /api/users - Listar usuarios (admin only)
// Backend: Gestión de usuarios

import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Verificar autenticación
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    // Verificar que sea admin
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Solo admins pueden ver usuarios" }, { status: 403 })
    }

    // Obtener todos los usuarios
    const { data: users, error } = await supabase
      .from("profiles")
      .select("id, email, full_name, role, created_at")
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: "Error al obtener usuarios" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: users,
      count: users?.length || 0,
    })
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
