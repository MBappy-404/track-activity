"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { ActivityModal, type ActivityFormData } from "@/components/activity-modal"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { LogOut, Plus, Calendar, BarChart3, Database, Menu, X, HelpCircle } from "lucide-react"
import { NotificationManager } from "@/components/notification-manager"

interface ActivityData {
  id: string
  name: string
  value: string | number
  date: string
}

const activities = [
  { id: "prayer", name: "নামাজ", description: "আজ কত রাকাত নামাজ পড়েছেন?" },
  { id: "mobile", name: "মোবাইল ব্যবহার", description: "আজ কতক্ষণ মোবাইল ব্যবহার করেছেন?" },
  { id: "learning", name: "নতুন শিক্ষা", description: "আজ নতুন কি শিখেছেন?" },
  { id: "travel", name: "ভ্রমণ", description: "আজ কোথাও ঘুরতে গিয়েছেন?" },
  { id: "masturbation", name: "মাস্টারবেশন", description: "আজ মাস্টারবেশন হয়েছে?" },
  { id: "donation", name: "দান", description: "আজ কতটুকু দান করেছেন?" },
  { id: "bad_deeds", name: "খারাপ কাজ", description: "আজ কতবার খারাপ কাজ করেছেন?" },
  { id: "sleep", name: "ঘুম", description: "আজ কত ঘন্টা ঘুমিয়েছেন?" },
  { id: "good_work", name: "ভালো কাজ", description: "আজ ভালো কাজ হয়েছে কিনা?" },
]

export default function DashboardPage() {
  const [username, setUsername] = useState("")
  const [todayData, setTodayData] = useState<ActivityFormData | null>(null)
  const [currentDate, setCurrentDate] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedActivity, setSelectedActivity] = useState<string>("")
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const storedUsername = localStorage.getItem("username")
    if (storedUsername) {
      setUsername(storedUsername)
    }

    // Set current date
    const today = new Date()
    const bengaliDate = today.toLocaleDateString("bn-BD", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
    setCurrentDate(bengaliDate)

    // Load today's data
    loadTodayData()

    // Check for 24-hour activity reminder
    checkActivityReminder()
  }, [])

  const loadTodayData = () => {
    const today = new Date().toISOString().split("T")[0]
    const storedData = localStorage.getItem(`activities_${today}`)
    if (storedData) {
      setTodayData(JSON.parse(storedData))
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn")
    localStorage.removeItem("username")
    router.push("/login")
  }

  const handleAddActivity = (activityId: string) => {
    setSelectedActivity(activityId)
    setIsModalOpen(true)
  }

  const handleSaveActivity = (data: ActivityFormData) => {
    const dateKey = `activities_${data.date}`
    localStorage.setItem(dateKey, JSON.stringify(data))
    localStorage.setItem("lastActivityDate", Date.now().toString())
    setTodayData(data)
    setIsModalOpen(false)
  }

  const handleViewAnalytics = () => {
    router.push("/analytics")
  }

  const handleViewReports = () => {
    router.push("/reports")
  }

  const handleViewDataManagement = () => {
    router.push("/data-management")
  }

  const handleViewHowItWorks = () => {
    router.push("/how-it-works")
  }

  const isActivityCompleted = (activityId: string) => {
    if (!todayData) return false

    switch (activityId) {
      case "prayer":
        return Array.isArray(todayData.prayer) ? todayData.prayer.length > 0 : todayData.prayer !== ""
      case "mobile":
        return todayData.mobileUsage !== ""
      case "learning":
        return Array.isArray(todayData.learning) ? todayData.learning.length > 0 : todayData.learning !== ""
      case "travel":
        return todayData.travel !== ""
      case "masturbation":
        return todayData.masturbation !== ""
      case "donation":
        return todayData.donation !== ""
      case "bad_deeds":
        return todayData.badDeeds !== ""
      case "sleep":
        return todayData.sleep !== ""
      case "good_work":
        return todayData.goodWork !== "" && Number(todayData.goodWork) > 0
      default:
        return false
    }
  }

  const getCompletedCount = () => {
    if (!todayData) return 0
    let count = 0
    if (Array.isArray(todayData.prayer) ? todayData.prayer.length > 0 : todayData.prayer !== "") count++
    if (todayData.mobileUsage !== "") count++
    if (Array.isArray(todayData.learning) ? todayData.learning.length > 0 : todayData.learning !== "") count++
    if (todayData.travel !== "") count++
    if (todayData.masturbation !== "") count++
    if (todayData.donation !== "") count++
    if (todayData.badDeeds !== "") count++
    if (todayData.sleep !== "") count++
    if (todayData.goodWork !== "" && Number(todayData.goodWork) > 0) count++
    return count
  }

  const checkActivityReminder = () => {
    const today = new Date().toISOString().split("T")[0]
    const todayData = localStorage.getItem(`activities_${today}`)
    const lastActivityDate = localStorage.getItem("lastActivityDate")

    if (!todayData && lastActivityDate) {
      const daysSinceLastActivity = Math.floor((Date.now() - Number.parseInt(lastActivityDate)) / (1000 * 60 * 60 * 24))

      if (daysSinceLastActivity >= 1 && "Notification" in window && Notification.permission === "granted") {
        new Notification("দৈনিক কার্যক্রম ট্র্যাকার", {
          body: `${daysSinceLastActivity} দিন হয়ে গেছে! আজকের কার্যক্রম যোগ করুন।`,
          icon: "/favicon.ico",
          badge: "/favicon.ico",
        })
      }
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6">
            <div className="flex justify-between items-center h-14 sm:h-16">
              <div className="flex items-center justify-center flex-1 sm:justify-start sm:flex-initial space-x-2 sm:space-x-4">
                <h1 className="text-base sm:text-xl font-bold text-primary text-center sm:text-left">
                  দৈনিক কার্যক্রম ট্র্যাকার
                </h1>
                <Badge variant="secondary" className="text-xs sm:text-sm hidden lg:flex">
                  <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                  {currentDate}
                </Badge>
              </div>

              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center space-x-2 lg:space-x-4">
                <span className="text-xs lg:text-sm text-muted-foreground">স্বাগতম, {username}</span>
                <Button variant="outline" size="sm" onClick={handleViewAnalytics}>
                  <BarChart3 className="w-4 h-4 mr-1 lg:mr-2" />
                  <span className="hidden lg:inline">বিশ্লেষণ</span>
                </Button>
                <Button variant="outline" size="sm" onClick={handleViewReports}>
                  <Calendar className="w-4 h-4 mr-1 lg:mr-2" />
                  <span className="hidden lg:inline">রিপোর্ট</span>
                </Button>
                <Button variant="outline" size="sm" onClick={handleViewDataManagement}>
                  <Database className="w-4 h-4 mr-1 lg:mr-2" />
                  <span className="hidden lg:inline">ডেটা</span>
                </Button>
                <Button variant="outline" size="sm" onClick={handleViewHowItWorks}>
                  <HelpCircle className="w-4 h-4 mr-1 lg:mr-2" />
                  <span className="hidden lg:inline">সাহায্য</span>
                </Button>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-1 lg:mr-2" />
                  <span className="hidden lg:inline">লগআউট</span>
                </Button>
              </div>

              {/* Mobile Menu Button */}
              <div className="md:hidden">
                <Button variant="ghost" size="sm" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                  {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </Button>
              </div>
            </div>

            {/* Mobile Navigation Menu */}
            {isMobileMenuOpen && (
              <div className="md:hidden border-t border-border bg-card">
                <div className="px-2 py-3 space-y-2">
                  <div className="text-sm text-muted-foreground mb-2">স্বাগতম, {username}</div>
                  <Badge variant="secondary" className="text-xs mb-3 flex w-fit">
                    <Calendar className="w-3 h-3 mr-1" />
                    {currentDate}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => {
                      handleViewAnalytics()
                      setIsMobileMenuOpen(false)
                    }}
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    বিশ্লেষণ
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => {
                      handleViewReports()
                      setIsMobileMenuOpen(false)
                    }}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    রিপোর্ট
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => {
                      handleViewDataManagement()
                      setIsMobileMenuOpen(false)
                    }}
                  >
                    <Database className="w-4 h-4 mr-2" />
                    ডেটা ব্যবস্থাপনা
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => {
                      handleViewHowItWorks()
                      setIsMobileMenuOpen(false)
                    }}
                  >
                    <HelpCircle className="w-4 h-4 mr-2" />
                    কীভাবে কাজ করে
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-destructive"
                    onClick={() => {
                      handleLogout()
                      setIsMobileMenuOpen(false)
                    }}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    লগআউট
                  </Button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-8">
          <div className="mb-4 sm:mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-3 sm:p-4">
            <div className="overflow-hidden">
              <div className="animate-pulse">
                <p className="text-xs sm:text-sm text-yellow-800 text-center">
                  📢 <strong>গুরুত্বপূর্ণ তথ্য:</strong> এই ওয়েবসাইটের সব তথ্য কেবলমাত্র আপনার ব্রাউজারেই (লোকালভাবে) সংরক্ষিত থাকে; সার্ভারে
                  কোনো ডেটা সেভ হয় না, তাই ব্রাউজারের ডেটা/ক্যাশ ক্লিয়ার করলে বা অন্য ব্রাউজার ব্যবহার করলে সব তথ্য মুছে যাবে—ব্যক্তিগত তথ্য
                  হারানো এড়াতে নিয়মিত ব্যাকআপ নিতে ভুলবেন না।
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* Stats Cards */}
            <div className="lg:col-span-1 space-y-3 sm:space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">আজকের সংক্ষিপ্ত তথ্য</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">সম্পন্ন কার্যক্রম</span>
                    <Badge variant="default">
                      {getCompletedCount()}/{activities.length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">আজকের তারিখ</span>
                    <span className="text-sm font-medium">{new Date().toLocaleDateString("bn-BD")}</span>
                  </div>
                </CardContent>
              </Card>

              <NotificationManager />

              <Card className="lg:block">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">দ্রুত অ্যাকশন</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full bg-transparent" size="sm" onClick={handleViewAnalytics}>
                    <BarChart3 className="w-4 h-4 mr-2" />
                    বিশ্লেষণ দেখুন
                  </Button>
                  <Button variant="outline" className="w-full bg-transparent" size="sm" onClick={handleViewReports}>
                    <Calendar className="w-4 h-4 mr-2" />
                    রিপোর্ট দেখুন
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full bg-transparent"
                    size="sm"
                    onClick={handleViewDataManagement}
                  >
                    <Database className="w-4 h-4 mr-2" />
                    ডেটা ব্যবস্থাপনা
                  </Button>
                  <Button variant="outline" className="w-full bg-transparent" size="sm" onClick={handleViewHowItWorks}>
                    <HelpCircle className="w-4 h-4 mr-2" />
                    কীভাবে কাজ করে
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Activities Table */}
            <div className="lg:col-span-3">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg font-semibold">আজকের কার্যক্রম</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[120px] sm:w-[200px] text-xs sm:text-sm">কার্যক্রমের নাম</TableHead>
                          <TableHead className="hidden md:table-cell text-xs sm:text-sm">বিবরণ</TableHead>
                          <TableHead className="w-[60px] sm:w-[120px] text-xs sm:text-sm">অবস্থা</TableHead>
                          <TableHead className="w-[80px] sm:w-[150px] text-right text-xs sm:text-sm">অ্যাকশন</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {activities.map((activity) => {
                          const isCompleted = isActivityCompleted(activity.id)

                          return (
                            <TableRow key={activity.id}>
                              <TableCell className="font-medium text-xs sm:text-sm p-2 sm:p-4">
                                {activity.name}
                              </TableCell>
                              <TableCell className="text-muted-foreground text-xs sm:text-sm hidden md:table-cell p-2 sm:p-4">
                                {activity.description}
                              </TableCell>
                              <TableCell className="p-2 sm:p-4">
                                {isCompleted ? (
                                  <Badge variant="default" className="text-xs">
                                    সম্পন্ন
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary" className="text-xs">
                                    অসম্পন্ন
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-right p-2 sm:p-4">
                                <Button
                                  size="sm"
                                  variant={isCompleted ? "outline" : "default"}
                                  onClick={() => handleAddActivity(activity.id)}
                                  className="text-xs h-8 px-2 sm:h-9 sm:px-3"
                                >
                                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                  <span className="hidden sm:inline">{isCompleted ? "আপডেট করুন" : "যোগ করুন"}</span>
                                  <span className="sm:hidden">{isCompleted ? "আপডেট" : "যোগ"}</span>
                                </Button>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        <ActivityModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          activityId={selectedActivity}
          activityName={activities.find((a) => a.id === selectedActivity)?.name || ""}
          onSave={handleSaveActivity}
          existingData={todayData}
        />
      </div>
    </AuthGuard>
  )
}
