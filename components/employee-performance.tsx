"use client"

import { useMemo } from "react"
import type { Invoice } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Pie, PieChart, Cell, ResponsiveContainer, Legend } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface EmployeePerformanceProps {
  invoices: Invoice[]
}

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"]

export function EmployeePerformance({ invoices }: EmployeePerformanceProps) {
  const chartData = useMemo(() => {
    const employeeRevenue = invoices.reduce(
      (acc, inv) => {
        if (!acc[inv.employeeName]) {
          acc[inv.employeeName] = 0
        }
        acc[inv.employeeName] += inv.total
        return acc
      },
      {} as Record<string, number>,
    )

    return Object.entries(employeeRevenue).map(([name, revenue]) => ({
      name,
      value: revenue,
    }))
  }, [invoices])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rendimiento por Empleado</CardTitle>
        <CardDescription>Distribución de ingresos</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{
            value: {
              label: "Ingresos",
            },
          }}
          className="h-[300px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
