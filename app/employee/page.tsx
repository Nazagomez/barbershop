"use client"

import { ProtectedRoute } from "@/components/protected-route"
import { Navbar } from "@/components/navbar"
import { TicketCreation } from "@/components/ticket-creation"
import { EmployeeTicketHistory } from "@/components/employee-ticket-history"

export default function EmployeePage() {
  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <div className="space-y-6">
            <TicketCreation />
            <EmployeeTicketHistory />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
