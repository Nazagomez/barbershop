import type { Service, Invoice, User } from "./types"

export const mockServices: Service[] = [
  {
    id: "1",
    name: "Corte Clásico",
    price: 15000,
    category: "Cortes",
    duration: 30,
    isActive: true,
  },
  {
    id: "2",
    name: "Corte + Barba",
    price: 25000,
    category: "Cortes",
    duration: 45,
    isActive: true,
  },
  {
    id: "3",
    name: "Afeitado Tradicional",
    price: 12000,
    category: "Afeitado",
    duration: 25,
    isActive: true,
  },
  {
    id: "4",
    name: "Diseño de Barba",
    price: 18000,
    category: "Barba",
    duration: 35,
    isActive: true,
  },
  {
    id: "5",
    name: "Tinte de Cabello",
    price: 30000,
    category: "Coloración",
    duration: 60,
    isActive: true,
  },
  {
    id: "6",
    name: "Tratamiento Capilar",
    price: 20000,
    category: "Tratamientos",
    duration: 40,
    isActive: true,
  },
]

export const mockUsers: User[] = [
  {
    id: "1",
    username: "admin",
    fullName: "Carlos Administrador",
    role: "ADMIN",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    username: "juan",
    fullName: "Juan Pérez",
    role: "EMPLOYEE",
    createdAt: new Date("2024-01-15"),
  },
  {
    id: "3",
    username: "maria",
    fullName: "María González",
    role: "EMPLOYEE",
    createdAt: new Date("2024-02-01"),
  },
]

// Generate mock invoices for the last 30 days
export const generateMockInvoices = (): Invoice[] => {
  const invoices: Invoice[] = []
  const employees = mockUsers.filter((u) => u.role === "EMPLOYEE")
  let invoiceCounter = 1

  for (let i = 0; i < 30; i++) {
    const date = new Date()
    date.setDate(date.getDate() - i)

    // Generate 3-8 invoices per day
    const invoicesPerDay = Math.floor(Math.random() * 6) + 3

    for (let j = 0; j < invoicesPerDay; j++) {
      const employee = employees[Math.floor(Math.random() * employees.length)]
      const numItems = Math.floor(Math.random() * 3) + 1
      const items = []

      for (let k = 0; k < numItems; k++) {
        const service = mockServices[Math.floor(Math.random() * mockServices.length)]
        items.push({
          serviceId: service.id,
          serviceName: service.name,
          price: service.price,
          quantity: 1,
        })
      }

      const subtotal = items.reduce((sum, item) => sum + item.price, 0)
      const discount = Math.random() > 0.8 ? Math.floor(subtotal * 0.1) : 0
      const total = subtotal - discount

      invoices.push({
        id: `inv-${invoiceCounter}`,
        invoiceNumber: `INV-${String(invoiceCounter).padStart(6, "0")}`,
        employeeId: employee.id,
        employeeName: employee.fullName,
        items,
        subtotal,
        discount,
        total,
        paymentMethod: ["CASH", "CARD", "TRANSFER"][Math.floor(Math.random() * 3)] as "CASH" | "CARD" | "TRANSFER",
        notes: Math.random() > 0.7 ? "Cliente frecuente" : undefined,
        createdAt: date,
      })

      invoiceCounter++
    }
  }

  return invoices.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
}
