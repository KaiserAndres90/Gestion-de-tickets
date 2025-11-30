// CLIENTE API: Funciones helper para hacer llamadas a la API
// Centraliza la lógica de llamadas HTTP

export async function apiCall<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<{ data?: T; error?: string; success: boolean }> {
  try {
    const response = await fetch(endpoint, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    })

    const result = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: result.error || "Error en la solicitud",
      }
    }

    return {
      success: true,
      data: result.data,
    }
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Error de red",
    }
  }
}

// Helpers específicos
export async function getTickets(filters?: {
  status?: string
  priority?: string
  assignedOnly?: boolean
}) {
  const params = new URLSearchParams()
  if (filters?.status) params.append("status", filters.status)
  if (filters?.priority) params.append("priority", filters.priority)
  if (filters?.assignedOnly) params.append("assignedOnly", "true")

  return apiCall(`/api/tickets?${params}`)
}

export async function getTicket(id: string) {
  return apiCall(`/api/tickets/${id}`)
}

export async function createTicket(data: {
  title: string
  description: string
  priority?: string
}) {
  return apiCall("/api/tickets", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function updateTicket(id: string, data: { status?: string; priority?: string; assigned_to?: string }) {
  return apiCall(`/api/tickets/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  })
}

export async function deleteTicket(id: string) {
  return apiCall(`/api/tickets/${id}`, {
    method: "DELETE",
  })
}

export async function getTicketComments(ticketId: string) {
  return apiCall(`/api/tickets/${ticketId}/comments`)
}

export async function addComment(ticketId: string, comment: string) {
  return apiCall(`/api/tickets/${ticketId}/comments`, {
    method: "POST",
    body: JSON.stringify({ comment }),
  })
}

export async function getUsers() {
  return apiCall("/api/users")
}

export async function updateUser(id: string, data: { role?: string; full_name?: string }) {
  return apiCall(`/api/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  })
}
