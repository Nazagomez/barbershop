import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/contexts/auth-context"
import { InvoiceProvider } from "@/contexts/invoice-context"
import { DataProvider } from "@/contexts/data-context"
import "./globals.css"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Barbershop Billing System",
  description: "Sistema de facturación para barberías",
  generator: "v0.app",
}

/**
 * Renders the root layout with the global providers.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <Suspense fallback={<div>Loading...</div>}>
            <AuthProvider>
              <DataProvider>
                <InvoiceProvider>{children}</InvoiceProvider>
              </DataProvider>
            </AuthProvider>
          </Suspense>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
