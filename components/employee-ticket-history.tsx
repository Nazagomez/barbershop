"use client"

import { useMemo } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useInvoices } from "@/contexts/invoice-context"
import { InvoiceTable } from "@/components/invoice-table"

/**
 * Renders the ticket history for the authenticated employee.
 */
export function EmployeeTicketHistory(): JSX.Element | null {
  const { user } = useAuth()
  const { invoices } = useInvoices()
  const employeeInvoices = useMemo(() => {
    if (!user) {
      return []
    }
    return invoices.filter((invoice) => invoice.employeeId === user.id)
  }, [user, invoices])
  if (!user) {
    return null
  }
  return (
    <InvoiceTable
      invoices={employeeInvoices}
      title="Mis Tickets"
      description="Historial completo de tickets generados por este usuario"
    />
  )
}


