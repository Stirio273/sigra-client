"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { reportService } from "@/services/report.mock" // TEMP: fictive data

const getCurrentWeekRange = (): { from: string; to: string } => {
  const today = new Date()
  const day = today.getDay()
  const diff = day === 0 ? 6 : day - 1
  const monday = new Date(today)
  monday.setDate(today.getDate() - diff)

  const format = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
  }

  return {
    from: format(monday),
    to: format(today),
  }
}

export function TicketsEscalades() {
  const { from, to } = getCurrentWeekRange()
  const [count, setCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)

    try {
      const value = await reportService.getEscalatedTicketsCount(from, to)
      setCount(value)
    } catch (err) {
      setError(err instanceof Error ? err.message : "LOAD_FAILED")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tickets escaladés</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex h-[80px] w-full items-center justify-center text-sm text-muted-foreground">
            Chargement...
          </div>
        ) : error ? (
          <div className="flex h-[80px] w-full items-center justify-center text-sm text-destructive">
            {error}
          </div>
        ) : (
          <>
            <div className="text-4xl font-bold">{count !== null ? count : "-"}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Nombre de tickets transférés
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
