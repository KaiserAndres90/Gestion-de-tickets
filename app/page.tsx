"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function Home() {
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        router.push("/dashboard")
      }
    }
    checkUser()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted flex items-center justify-center p-4">
      <div className="max-w-2xl text-center space-y-6">
        <h1 className="text-5xl font-bold text-balance">Sistema de Tickets de Soporte</h1>
        <p className="text-xl text-muted-foreground text-balance">
          Plataforma profesional para gestionar solicitudes de soporte interno
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/auth/login">
            <Button size="lg">Iniciar Sesión</Button>
          </Link>
          <Link href="/auth/signup">
            <Button size="lg" variant="outline">
              Registrarse
            </Button>
          </Link>
        </div>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
          <div className="p-6 rounded-lg bg-card border">
            <h3 className="font-semibold mb-2">Fácil de Usar</h3>
            <p className="text-sm text-muted-foreground">Interfaz intuitiva para crear y gestionar tickets</p>
          </div>
          <div className="p-6 rounded-lg bg-card border">
            <h3 className="font-semibold mb-2">Gestión Completa</h3>
            <p className="text-sm text-muted-foreground">Asigna, prioriza y resuelve tickets de forma eficiente</p>
          </div>
          <div className="p-6 rounded-lg bg-card border">
            <h3 className="font-semibold mb-2">Colaboración</h3>
            <p className="text-sm text-muted-foreground">Comenta y colabora en tiempo real en cada ticket</p>
          </div>
        </div>
      </div>
    </div>
  )
}
