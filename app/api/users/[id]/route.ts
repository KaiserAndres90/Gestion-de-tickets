// API ROUTE: PATCH /api/users/[id] - Actualizar usuario (admin only)

import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { role, full_name } = body

    // Validar rol
    const validRoles = ["user", "agent", "admin"]
    if (role && !validRoles.includes(role)) {
      return NextResponse.json({ error: "Rol inválido" }, { status: 400 })
    }

    const supabase = await createClient()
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
      return NextResponse.json({ error: "Solo admins pueden actualizar usuarios" }, { status: 403 })
    }

    // Actualizar usuario
    const updateData: any = {}
    if (role) updateData.role = role
    if (full_name) updateData.full_name = full_name

    const { data: updatedUser, error } = await supabase
      .from("profiles")
      .update(updateData)
      .eq("id", id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: "Error al actualizar usuario" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: updatedUser,
      message: "Usuario actualizado",
    })
  } catch (err: any) {
    console.error("[v0] Unexpected error:", err)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
