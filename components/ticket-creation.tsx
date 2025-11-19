"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useInvoices } from "@/contexts/invoice-context"
import { mockServices } from "@/lib/mock-data"
import type { InvoiceItem, Invoice } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, Receipt, DollarSign, Printer } from "lucide-react"
import { useRouter } from "next/navigation"
import { printReceipt } from "@/lib/print-utils"

export function TicketCreation() {
  const { user } = useAuth()
  const { addInvoice, invoices } = useInvoices()
  const router = useRouter()
  const [items, setItems] = useState<InvoiceItem[]>([])
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD" | "TRANSFER">("CASH")
  const [discount, setDiscount] = useState(0)
  const [notes, setNotes] = useState("")
  const [showSuccess, setShowSuccess] = useState(false)
  const [lastInvoice, setLastInvoice] = useState<Invoice | null>(null)

  const addItem = (serviceId: string) => {
    const service = mockServices.find((s) => s.id === serviceId)
    if (!service) return

    const existingItem = items.find((item) => item.serviceId === serviceId)
    if (existingItem) {
      setItems(items.map((item) => (item.serviceId === serviceId ? { ...item, quantity: item.quantity + 1 } : item)))
    } else {
      setItems([
        ...items,
        {
          serviceId: service.id,
          serviceName: service.name,
          price: service.price,
          quantity: 1,
        },
      ])
    }
  }

  const removeItem = (serviceId: string) => {
    setItems(items.filter((item) => item.serviceId !== serviceId))
  }

  const updateQuantity = (serviceId: string, quantity: number) => {
    if (quantity < 1) return
    setItems(items.map((item) => (item.serviceId === serviceId ? { ...item, quantity } : item)))
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const total = subtotal - discount

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return

    addInvoice({
      employeeId: user!.id,
      employeeName: user!.fullName,
      items,
      subtotal,
      discount,
      total,
      paymentMethod,
      notes: notes || undefined,
    })

    // Get the newly created invoice
    const newInvoice = invoices[0]
    setLastInvoice(newInvoice)

    // Reset form
    setItems([])
    setDiscount(0)
    setNotes("")
    setPaymentMethod("CASH")
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 5000)
  }

  const handlePrint = () => {
    if (lastInvoice) {
      printReceipt(lastInvoice)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Crear Ticket</h2>
        <p className="text-muted-foreground">Agrega servicios y genera una factura para el cliente</p>
      </div>

      {showSuccess && (
        <div className="rounded-lg bg-chart-2/20 p-4 text-chart-2 border border-chart-2/30 flex items-center justify-between">
          <p className="font-medium">Ticket creado exitosamente</p>
          <Button onClick={handlePrint} variant="outline" size="sm" className="gap-2 bg-transparent">
            <Printer className="h-4 w-4" />
            Imprimir Recibo
          </Button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Service Selection */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Servicios Disponibles</CardTitle>
            <CardDescription>Selecciona los servicios realizados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {mockServices.map((service) => (
                <button
                  key={service.id}
                  onClick={() => addItem(service.id)}
                  className="flex items-start gap-3 rounded-lg border border-border bg-card p-4 text-left transition-colors hover:bg-accent"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Receipt className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="font-medium text-foreground">{service.name}</p>
                    <p className="text-sm text-muted-foreground">{service.category}</p>
                    <p className="text-sm font-semibold text-primary">{formatCurrency(service.price)}</p>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Ticket Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Resumen del Ticket</CardTitle>
            <CardDescription>Servicios seleccionados</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {items.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-8 text-center">
                  <Receipt className="mx-auto h-8 w-8 text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">No hay servicios seleccionados</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.serviceId} className="flex items-center gap-2 rounded-lg border border-border p-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{item.serviceName}</p>
                        <p className="text-xs text-muted-foreground">{formatCurrency(item.price)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.serviceId, Number.parseInt(e.target.value))}
                          className="h-8 w-16 text-center"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => removeItem(item.serviceId)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3 border-t border-border pt-4">
                <div className="space-y-2">
                  <Label htmlFor="payment">Método de Pago</Label>
                  <Select value={paymentMethod} onValueChange={(value: any) => setPaymentMethod(value)}>
                    <SelectTrigger id="payment">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CASH">Efectivo</SelectItem>
                      <SelectItem value="CARD">Tarjeta</SelectItem>
                      <SelectItem value="TRANSFER">Transferencia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="discount">Descuento</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="discount"
                      type="number"
                      min="0"
                      max={subtotal}
                      value={discount}
                      onChange={(e) => setDiscount(Number.parseInt(e.target.value) || 0)}
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notas (Opcional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Observaciones del servicio..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>

              <div className="space-y-2 border-t border-border pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-medium text-foreground">{formatCurrency(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Descuento:</span>
                    <span className="font-medium text-destructive">-{formatCurrency(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-foreground">Total:</span>
                  <span className="text-primary">{formatCurrency(total)}</span>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={items.length === 0}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Ticket
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
