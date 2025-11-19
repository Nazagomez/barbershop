"use client"

import { useMemo } from "react"
import type { Invoice } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface RevenueChartProps {
  invoices: Invoice[]
}

export function RevenueChart({ invoices }: RevenueChartProps) {
  const chartData = useMemo(() => {
    const dailyRevenue = invoices.reduce(
      (acc, inv) => {
        const date = new Date(inv.createdAt).toLocaleDateString("es-CO", {
          month: "short",
          day: "numeric",
        })
        if (!acc[date]) {
          acc[date] = 0
        }
        acc[date] += inv.total
        return acc
      },
      {} as Record<string, number>,
    )

    return Object.entries(dailyRevenue)
      .map(([date, revenue]) => ({
        date,
        revenue,
      }))
      .slice(-14) // Last 14 days
  }, [invoices])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ingresos Diarios</CardTitle>
        <CardDescription>Últimos 14 días</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{
            revenue: {
              label: "Ingresos",
              color: "hsl(var(--chart-1))",
            },
          }}
          className="h-[300px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="revenue" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
