"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"

interface Ticket {
  id: string
  title: string
  description: string
  status: "open" | "in_progress" | "resolved" | "closed"
  priority: "low" | "medium" | "high" | "urgent"
  created_at: string
}

interface TicketListProps {
  tickets: Ticket[]
  isLoading: boolean
}

export function TicketList({ tickets, isLoading }: TicketListProps) {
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

  if (isLoading) {
    return <div className="text-center py-8">Cargando tickets...</div>
  }

  if (tickets.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">No hay tickets disponibles</CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {tickets.map((ticket) => (
        <Card key={ticket.id} className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <Link href={`/tickets/${ticket.id}`}>
                  <h3 className="font-semibold text-lg hover:text-primary truncate">{ticket.title}</h3>
                </Link>
                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{ticket.description}</p>
              </div>
              <div className="flex flex-col gap-2 items-end">
                <Badge className={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
                <Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
              <span>{new Date(ticket.created_at).toLocaleDateString("es-ES")}</span>
              <Link href={`/tickets/${ticket.id}`}>
                <Button variant="ghost" size="sm">
                  Ver Detalles
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
