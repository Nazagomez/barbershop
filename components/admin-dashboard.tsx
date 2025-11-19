"use client"

import { useState, useMemo } from "react"
import { useInvoices } from "@/contexts/invoice-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { DollarSign, Receipt, TrendingUp, Users, Download } from "lucide-react"
import { RevenueChart } from "@/components/revenue-chart"
import { EmployeePerformance } from "@/components/employee-performance"
import { InvoiceTable } from "@/components/invoice-table"
import { exportToExcel } from "@/lib/excel-utils"

type DateFilter = "today" | "week" | "month" | "custom"

export function AdminDashboard() {
  const { invoices } = useInvoices()
  const [dateFilter, setDateFilter] = useState<DateFilter>("month")
  const [customStartDate, setCustomStartDate] = useState("")
  const [customEndDate, setCustomEndDate] = useState("")
  const [selectedEmployee, setSelectedEmployee] = useState<string>("all")

  const filteredInvoices = useMemo(() => {
    const now = new Date()
    let startDate: Date

    switch (dateFilter) {
      case "today":
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        break
      case "week":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case "month":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      case "custom":
        if (!customStartDate) return invoices
        startDate = new Date(customStartDate)
        break
      default:
        return invoices
    }

    let filtered = invoices.filter((inv) => {
      const invDate = new Date(inv.createdAt)
      if (dateFilter === "custom" && customEndDate) {
        const endDate = new Date(customEndDate)
        endDate.setHours(23, 59, 59, 999)
        return invDate >= startDate && invDate <= endDate
      }
      return invDate >= startDate
    })

    if (selectedEmployee !== "all") {
      filtered = filtered.filter((inv) => inv.employeeId === selectedEmployee)
    }

    return filtered
  }, [invoices, dateFilter, customStartDate, customEndDate, selectedEmployee])

  const stats = useMemo(() => {
    const totalRevenue = filteredInvoices.reduce((sum, inv) => sum + inv.total, 0)
    const totalInvoices = filteredInvoices.length
    const averageTicket = totalInvoices > 0 ? totalRevenue / totalInvoices : 0

    // Calculate per-employee revenue
    const employeeRevenue = filteredInvoices.reduce(
      (acc, inv) => {
        if (!acc[inv.employeeId]) {
          acc[inv.employeeId] = { name: inv.employeeName, revenue: 0 }
        }
        acc[inv.employeeId].revenue += inv.total
        return acc
      },
      {} as Record<string, { name: string; revenue: number }>,
    )

    const topEmployee = Object.values(employeeRevenue).sort((a, b) => b.revenue - a.revenue)[0] || {
      name: "N/A",
      revenue: 0,
    }

    return {
      totalRevenue,
      totalInvoices,
      averageTicket,
      topEmployee,
    }
  }, [filteredInvoices])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const employees = useMemo(() => {
    const uniqueEmployees = Array.from(new Set(invoices.map((inv) => inv.employeeId))).map((id) => {
      const invoice = invoices.find((inv) => inv.employeeId === id)!
      return { id, name: invoice.employeeName }
    })
    return uniqueEmployees
  }, [invoices])

  const handleExportExcel = () => {
    const filename = `facturas_${dateFilter}_${selectedEmployee !== "all" ? selectedEmployee : "todos"}`
    exportToExcel(filteredInvoices, filename)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h2>
          <p className="text-muted-foreground">Análisis de ventas y rendimiento</p>
        </div>
        <Button onClick={handleExportExcel} variant="outline" className="gap-2 bg-transparent">
          <Download className="h-4 w-4" />
          Exportar a Excel
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>Personaliza el rango de datos a visualizar</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="date-filter">Período</Label>
              <Select value={dateFilter} onValueChange={(value: DateFilter) => setDateFilter(value)}>
                <SelectTrigger id="date-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Hoy</SelectItem>
                  <SelectItem value="week">Última Semana</SelectItem>
                  <SelectItem value="month">Este Mes</SelectItem>
                  <SelectItem value="custom">Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {dateFilter === "custom" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="start-date">Fecha Inicio</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">Fecha Fin</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="employee-filter">Empleado</Label>
              <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                <SelectTrigger id="employee-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(stats.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">
              {filteredInvoices.length} ticket{filteredInvoices.length !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.totalInvoices}</div>
            <p className="text-xs text-muted-foreground">Facturas generadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Promedio</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(stats.averageTicket)}</div>
            <p className="text-xs text-muted-foreground">Por transacción</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mejor Empleado</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(stats.topEmployee.revenue)}</div>
            <p className="text-xs text-muted-foreground">{stats.topEmployee.name}</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueChart invoices={filteredInvoices} />
        <EmployeePerformance invoices={filteredInvoices} />
      </div>

      {/* Invoice Table */}
      <InvoiceTable invoices={filteredInvoices} />
    </div>
  )
}
