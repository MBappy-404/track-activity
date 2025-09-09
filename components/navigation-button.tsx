"use client"

import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Home } from "lucide-react"

export function NavigationButton() {
  const router = useRouter()
  const pathname = usePathname()

  // Don't show on login page or if already on dashboard
  if (pathname === "/login" || pathname === "/dashboard") {
    return null
  }

  const handleGoToDashboard = () => {
    router.push("/dashboard")
  }

  return (
    <div className="fixed bottom-6 left-6 z-50">
      <Button
        onClick={handleGoToDashboard}
        className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg cursor-pointer"
        size="lg"
      >
        <Home className="w-5 h-5 mr-2" />
        দৈনিক ট্র্যাকার
      </Button>
    </div>
  )
}
