"use client"

import { AuthGuard } from "@/components/auth-guard"
import { ReportGenerator } from "@/components/report-generator"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

export default function ReportsPage() {
  const router = useRouter()

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-4">
                <Button variant="ghost" size="sm" onClick={() => router.back()}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  ফিরে যান
                </Button>
                <h1 className="text-xl font-bold text-primary">রিপোর্ট ও বিশ্লেষণ</h1>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="overflow-hidden">
              <div className="animate-pulse">
                <p className="text-sm text-yellow-800 text-center">
                  📢 <strong>গুরুত্বপূর্ণ তথ্য:</strong> এই ওয়েবসাইটে সমস্ত ডেটা স্থানীয়ভাবে (লোকালি) আপনার ব্রাউজারে সংরক্ষিত হয়। ব্রাউজারের
                  ডেটা ক্লিয়ার করলে সব তথ্য মুছে যাবে। নিয়মিত ব্যাকআপ নিন।
                </p>
              </div>
            </div>
          </div>
          <ReportGenerator />
        </main>
      </div>
    </AuthGuard>
  )
}
