"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { User, Service } from "@/lib/types"
import { mockUsers, mockServices } from "@/lib/mock-data"

interface DataContextType {
  // Employees
  employees: User[]
  addEmployee: (employee: Omit<User, "id" | "createdAt">) => void
  updateEmployee: (id: string, employee: Partial<User>) => void
  deleteEmployee: (id: string) => void

  // Services
  services: Service[]
  addService: (service: Omit<Service, "id">) => void
  updateService: (id: string, service: Partial<Service>) => void
  deleteService: (id: string) => void
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [employees, setEmployees] = useState<User[]>([])
  const [services, setServices] = useState<Service[]>([])

  useEffect(() => {
    // Load from localStorage or use mock data
    const storedEmployees = localStorage.getItem("barbershop_employees")
    const storedServices = localStorage.getItem("barbershop_services")

    setEmployees(storedEmployees ? JSON.parse(storedEmployees) : mockUsers)
    setServices(storedServices ? JSON.parse(storedServices) : mockServices)
  }, [])

  // Employee CRUD operations
  const addEmployee = (employee: Omit<User, "id" | "createdAt">) => {
    const newEmployee: User = {
      ...employee,
      id: `emp-${Date.now()}`,
      createdAt: new Date(),
    }
    const updated = [...employees, newEmployee]
    setEmployees(updated)
    localStorage.setItem("barbershop_employees", JSON.stringify(updated))
  }

  const updateEmployee = (id: string, updates: Partial<User>) => {
    const updated = employees.map((emp) => (emp.id === id ? { ...emp, ...updates } : emp))
    setEmployees(updated)
    localStorage.setItem("barbershop_employees", JSON.stringify(updated))
  }

  const deleteEmployee = (id: string) => {
    const updated = employees.filter((emp) => emp.id !== id)
    setEmployees(updated)
    localStorage.setItem("barbershop_employees", JSON.stringify(updated))
  }

  // Service CRUD operations
  const addService = (service: Omit<Service, "id">) => {
    const newService: Service = {
      ...service,
      id: `srv-${Date.now()}`,
    }
    const updated = [...services, newService]
    setServices(updated)
    localStorage.setItem("barbershop_services", JSON.stringify(updated))
  }

  const updateService = (id: string, updates: Partial<Service>) => {
    const updated = services.map((srv) => (srv.id === id ? { ...srv, ...updates } : srv))
    setServices(updated)
    localStorage.setItem("barbershop_services", JSON.stringify(updated))
  }

  const deleteService = (id: string) => {
    const updated = services.filter((srv) => srv.id !== id)
    setServices(updated)
    localStorage.setItem("barbershop_services", JSON.stringify(updated))
  }

  return (
    <DataContext.Provider
      value={{
        employees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        services,
        addService,
        updateService,
        deleteService,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}
