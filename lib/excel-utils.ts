import type { Invoice } from "./types"

export function exportToExcel(invoices: Invoice[], filename = "facturas") {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // Create CSV content
  const headers = [
    "Número de Factura",
    "Fecha",
    "Empleado",
    "Servicios",
    "Método de Pago",
    "Subtotal",
    "Descuento",
    "Total",
    "Notas",
  ]

  const rows = invoices.map((invoice) => [
    invoice.invoiceNumber,
    formatDate(invoice.createdAt),
    invoice.employeeName,
    invoice.items.map((item) => `${item.serviceName} (${item.quantity})`).join("; "),
    invoice.paymentMethod === "CASH" ? "Efectivo" : invoice.paymentMethod === "CARD" ? "Tarjeta" : "Transferencia",
    invoice.subtotal,
    invoice.discount,
    invoice.total,
    invoice.notes || "",
  ])

  // Convert to CSV
  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row
        .map((cell) => {
          // Escape quotes and wrap in quotes if contains comma
          const cellStr = String(cell)
          if (cellStr.includes(",") || cellStr.includes('"') || cellStr.includes("\n")) {
            return `"${cellStr.replace(/"/g, '""')}"`
          }
          return cellStr
        })
        .join(","),
    ),
  ].join("\n")

  // Add BOM for proper Excel UTF-8 encoding
  const BOM = "\uFEFF"
  const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" })

  // Create download link
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", `${filename}_${new Date().toISOString().split("T")[0]}.csv`)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
