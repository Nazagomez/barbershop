"use client"

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

/**
 * Renders a button to toggle between light and dark themes.
 */
export function ThemeToggle(): JSX.Element {
  const { resolvedTheme, setTheme } = useTheme()
  const [isMounted, setIsMounted] = useState<boolean>(false)
  useEffect(() => {
    setIsMounted(true)
  }, [])
  const handleToggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }
  if (!isMounted) {
    return (
      <Button variant="ghost" size="icon" aria-label="Toggle theme" disabled>
        <Sun className="h-5 w-5" />
      </Button>
    )
  }
  const isDarkMode = resolvedTheme === "dark"
  return (
    <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={handleToggleTheme}>
      <Sun className={`h-5 w-5 ${isDarkMode ? "hidden" : "block"}`} />
      <Moon className={`h-5 w-5 ${isDarkMode ? "block" : "hidden"}`} />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}

