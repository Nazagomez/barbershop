export type UserRole = "ADMIN" | "EMPLOYEE"

export interface User {
  id: string
  username: string
  fullName: string
  role: UserRole
  createdAt: Date
}

export interface Service {
  id: string
  name: string
  price: number
  category: string
  duration: number // in minutes
  isActive: boolean
}

export interface InvoiceItem {
  serviceId: string
  serviceName: string
  price: number
  quantity: number
}

export interface Invoice {
  id: string
  invoiceNumber: string
  employeeId: string
  employeeName: string
  items: InvoiceItem[]
  subtotal: number
  discount: number
  total: number
  paymentMethod: "CASH" | "CARD" | "TRANSFER"
  notes?: string
  createdAt: Date
}

export interface DashboardStats {
  totalRevenue: number
  totalInvoices: number
  averageTicket: number
  topEmployee: {
    name: string
    revenue: number
  }
}
