// ESQUEMAS DE VALIDACIÓN: Tipado fuerte para datos
// Valida y transforma datos del cliente

export type TicketPriority = "low" | "medium" | "high" | "urgent"
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed"
export type UserRole = "user" | "agent" | "admin"

// Esquema de ticket
export interface Ticket {
  id: string
  title: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  created_by: string
  assigned_to: string | null
  created_at: string
  updated_at: string
  resolved_at: string | null
  profiles?: {
    full_name: string
    email: string
  }
  assigned_profiles?: {
    full_name: string
    email: string
  }
  ticket_comments?: Comment[]
}

// Esquema de comentario
export interface Comment {
  id: string
  ticket_id: string
  user_id: string
  comment: string
  created_at: string
  profiles?: {
    full_name: string
    email: string
  }
}

// Esquema de perfil
export interface UserProfile {
  id: string
  email: string
  full_name: string
  role: UserRole
  avatar_url?: string
  created_at: string
}

// Validadores
export function validateTicketPriority(value: any): TicketPriority {
  const valid = ["low", "medium", "high", "urgent"]
  if (!valid.includes(value)) throw new Error("Prioridad inválida")
  return value
}

export function validateTicketStatus(value: any): TicketStatus {
  const valid = ["open", "in_progress", "resolved", "closed"]
  if (!valid.includes(value)) throw new Error("Status inválido")
  return value
}

export function validateUserRole(value: any): UserRole {
  const valid = ["user", "agent", "admin"]
  if (!valid.includes(value)) throw new Error("Rol inválido")
  return value
}

export function validateCreateTicket(data: any) {
  if (!data.title || typeof data.title !== "string" || data.title.trim().length === 0) {
    throw new Error("Título requerido")
  }
  if (!data.description || typeof data.description !== "string" || data.description.trim().length === 0) {
    throw new Error("Descripción requerida")
  }
  if (data.priority && !["low", "medium", "high", "urgent"].includes(data.priority)) {
    throw new Error("Prioridad inválida")
  }
  return {
    title: data.title.trim(),
    description: data.description.trim(),
    priority: data.priority || "medium",
  }
}
