"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { Invoice } from "@/lib/types"
import { generateMockInvoices } from "@/lib/mock-data"

interface InvoiceContextType {
  invoices: Invoice[]
  addInvoice: (invoice: Omit<Invoice, "id" | "invoiceNumber" | "createdAt">) => void
}

const InvoiceContext = createContext<InvoiceContextType | undefined>(undefined)

export function InvoiceProvider({ children }: { children: React.ReactNode }) {
  const [invoices, setInvoices] = useState<Invoice[]>([])

  useEffect(() => {
    // Load mock invoices on mount
    const storedInvoices = localStorage.getItem("barbershop_invoices")
    if (storedInvoices) {
      const parsed = JSON.parse(storedInvoices)
      // Convert date strings back to Date objects
      const withDates = parsed.map((inv: Invoice) => ({
        ...inv,
        createdAt: new Date(inv.createdAt),
      }))
      setInvoices(withDates)
    } else {
      const mockInvoices = generateMockInvoices()
      setInvoices(mockInvoices)
      localStorage.setItem("barbershop_invoices", JSON.stringify(mockInvoices))
    }
  }, [])

  const addInvoice = (invoice: Omit<Invoice, "id" | "invoiceNumber" | "createdAt">) => {
    const newInvoice: Invoice = {
      ...invoice,
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-${String(invoices.length + 1).padStart(6, "0")}`,
      createdAt: new Date(),
    }

    const updatedInvoices = [newInvoice, ...invoices]
    setInvoices(updatedInvoices)
    localStorage.setItem("barbershop_invoices", JSON.stringify(updatedInvoices))
  }

  return <InvoiceContext.Provider value={{ invoices, addInvoice }}>{children}</InvoiceContext.Provider>
}

export function useInvoices() {
  const context = useContext(InvoiceContext)
  if (context === undefined) {
    throw new Error("useInvoices must be used within an InvoiceProvider")
  }
  return context
}
