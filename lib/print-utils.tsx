import type { Invoice } from "./types"

export function printReceipt(invoice: Invoice) {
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
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // Create print window with thermal receipt styling (80mm width)
  const printWindow = window.open("", "_blank")
  if (!printWindow) return

  const receiptHTML = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Recibo - ${invoice.invoiceNumber}</title>
        <style>
          @media print {
            @page {
              size: 80mm auto;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
            }
          }
          
          body {
            font-family: 'Courier New', monospace;
            width: 80mm;
            margin: 0 auto;
            padding: 10mm;
            font-size: 12px;
            line-height: 1.4;
          }
          
          .header {
            text-align: center;
            margin-bottom: 15px;
            border-bottom: 2px dashed #000;
            padding-bottom: 10px;
          }
          
          .header h1 {
            margin: 0;
            font-size: 18px;
            font-weight: bold;
          }
          
          .header p {
            margin: 3px 0;
            font-size: 11px;
          }
          
          .info {
            margin-bottom: 15px;
            font-size: 11px;
          }
          
          .info-row {
            display: flex;
            justify-content: space-between;
            margin: 3px 0;
          }
          
          .items {
            margin-bottom: 15px;
            border-top: 1px dashed #000;
            border-bottom: 1px dashed #000;
            padding: 10px 0;
          }
          
          .item {
            margin: 8px 0;
          }
          
          .item-name {
            font-weight: bold;
          }
          
          .item-details {
            display: flex;
            justify-content: space-between;
            font-size: 11px;
            margin-top: 2px;
          }
          
          .totals {
            margin-bottom: 15px;
          }
          
          .total-row {
            display: flex;
            justify-content: space-between;
            margin: 5px 0;
          }
          
          .total-row.final {
            font-size: 14px;
            font-weight: bold;
            border-top: 2px solid #000;
            padding-top: 8px;
            margin-top: 8px;
          }
          
          .footer {
            text-align: center;
            font-size: 11px;
            border-top: 2px dashed #000;
            padding-top: 10px;
          }
          
          .footer p {
            margin: 3px 0;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>BARBERSHOP</h1>
          <p>Sistema de Facturación</p>
          <p>NIT: 900.123.456-7</p>
        </div>
        
        <div class="info">
          <div class="info-row">
            <span>Factura:</span>
            <span><strong>${invoice.invoiceNumber}</strong></span>
          </div>
          <div class="info-row">
            <span>Fecha:</span>
            <span>${formatDate(invoice.createdAt)}</span>
          </div>
          <div class="info-row">
            <span>Atendido por:</span>
            <span>${invoice.employeeName}</span>
          </div>
          <div class="info-row">
            <span>Pago:</span>
            <span>${invoice.paymentMethod === "CASH" ? "Efectivo" : invoice.paymentMethod === "CARD" ? "Tarjeta" : "Transferencia"}</span>
          </div>
        </div>
        
        <div class="items">
          ${invoice.items
            .map(
              (item) => `
            <div class="item">
              <div class="item-name">${item.serviceName}</div>
              <div class="item-details">
                <span>${item.quantity} x ${formatCurrency(item.price)}</span>
                <span>${formatCurrency(item.price * item.quantity)}</span>
              </div>
            </div>
          `,
            )
            .join("")}
        </div>
        
        <div class="totals">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>${formatCurrency(invoice.subtotal)}</span>
          </div>
          ${
            invoice.discount > 0
              ? `
          <div class="total-row">
            <span>Descuento:</span>
            <span>-${formatCurrency(invoice.discount)}</span>
          </div>
          `
              : ""
          }
          <div class="total-row final">
            <span>TOTAL:</span>
            <span>${formatCurrency(invoice.total)}</span>
          </div>
        </div>
        
        ${
          invoice.notes
            ? `
        <div style="margin-bottom: 15px; font-size: 11px;">
          <strong>Notas:</strong> ${invoice.notes}
        </div>
        `
            : ""
        }
        
        <div class="footer">
          <p>¡Gracias por su visita!</p>
          <p>Vuelva pronto</p>
        </div>
      </body>
    </html>
  `

  printWindow.document.write(receiptHTML)
  printWindow.document.close()

  // Wait for content to load, then print
  printWindow.onload = () => {
    printWindow.focus()
    printWindow.print()
  }
}
