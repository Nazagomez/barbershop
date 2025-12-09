"use client"

import { useState } from "react"
import type { Invoice } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface InvoiceTableProps {
  invoices: Invoice[]
  title?: string
  description?: string
}

/**
 * Renders a table with the invoice history and shows details on row selection.
 */
export function InvoiceTable({ invoices, title = "Historial de Tickets", description = "Todas las transacciones registradas" }: InvoiceTableProps) {
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false)
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0 }).format(amount)
  }
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("es-CO", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
  }
  const getPaymentMethodLabel = (method: string) => {
    const labels = { CASH: "Efectivo", CARD: "Tarjeta", TRANSFER: "Transferencia" }
    return labels[method as keyof typeof labels] || method
  }
  const handleSelectInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setIsDialogOpen(true)
  }
  const handleCloseDialog = (open: boolean) => {
    setIsDialogOpen(open)
    if (!open) {
      setSelectedInvoice(null)
    }
  }
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Empleado</TableHead>
                  <TableHead>Servicios</TableHead>
                  <TableHead>Método de Pago</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No hay tickets registrados
                    </TableCell>
                  </TableRow>
                ) : (
                  invoices.slice(0, 50).map((invoice) => (
                    <TableRow key={invoice.id} className="cursor-pointer transition-colors hover:bg-muted/60" onClick={() => handleSelectInvoice(invoice)}>
                      <TableCell className="font-mono text-sm">{invoice.invoiceNumber}</TableCell>
                      <TableCell>{invoice.employeeName}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {invoice.items.map((item) => (
                            <Badge key={`${invoice.id}-${item.serviceId}`} variant="secondary" className="text-xs">
                              {item.serviceName} x{item.quantity}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{getPaymentMethodLabel(invoice.paymentMethod)}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDate(invoice.createdAt)}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(invoice.total)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-3xl">
          {selectedInvoice && (
            <>
              <DialogHeader>
                <DialogTitle>Ticket {selectedInvoice.invoiceNumber}</DialogTitle>
                <DialogDescription>Creado el {formatDate(selectedInvoice.createdAt)}</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4">
                <div className="grid gap-2 rounded-lg border border-border p-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase text-muted-foreground">Empleado</p>
                    <p className="font-semibold text-foreground">{selectedInvoice.employeeName}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-muted-foreground">Método de pago</p>
                    <p className="font-semibold text-foreground">{getPaymentMethodLabel(selectedInvoice.paymentMethod)}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-muted-foreground">Subtotal</p>
                    <p className="font-semibold text-foreground">{formatCurrency(selectedInvoice.subtotal)}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-muted-foreground">Descuento</p>
                    <p className="font-semibold text-foreground">{formatCurrency(selectedInvoice.discount)}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-muted-foreground">Total</p>
                    <p className="text-lg font-bold text-primary">{formatCurrency(selectedInvoice.total)}</p>
                  </div>
                </div>
                <div className="rounded-lg border border-border">
                  <div className="border-b border-border p-4">
                    <p className="text-sm font-semibold text-foreground">Servicios incluidos</p>
                  </div>
                  <div className="divide-y divide-border">
                    {selectedInvoice.items.map((item) => (
                      <div key={`${selectedInvoice.id}-${item.serviceId}`} className="flex items-center justify-between px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-foreground">{item.serviceName}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(item.price)} x {item.quantity} unidad{item.quantity !== 1 ? "es" : ""}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-foreground">{formatCurrency(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                </div>
                {selectedInvoice.notes && (
                  <div className="rounded-lg border border-border p-4">
                    <p className="text-xs uppercase text-muted-foreground">Notas</p>
                    <p className="text-sm text-foreground">{selectedInvoice.notes}</p>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
