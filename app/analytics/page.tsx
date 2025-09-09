"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ArrowLeft,
  TrendingUp,
  Calendar,
  PiIcon as PieIcon,
  Settings,
  Activity,
  Clock,
  BookOpen,
  Heart,
  Cigarette,
  Dumbbell,
  Plane,
  DollarSign,
  GraduationCap,
} from "lucide-react"
import { useRouter } from "next/navigation"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Cell,
  BarChart,
  Bar,
  Pie,
} from "recharts"
import type { ActivityFormData } from "@/components/activity-modal"
import { calculateDonationPercentage, getDonationStats, calculateDonationForPieChart } from "@/utils/donation-calculator" // Import donation calculator

interface ChartData {
  date: string
  bengaliDate: string
  completedActivities: number
  totalActivities: number
  completionRate: number
  prayer: number
  mobileUsage: string
  learning: number
  porasuna: number
  travel: number
  masturbation: number
  donation: number
  donationPercentage: number // Added donation percentage field
  badDeeds: number
  cigarettes: number
  exercise: number
  drugs: number
  sleep: number
  goodWork: number // Changed to number for counting good deeds
}

interface ChartSettings {
  prayer: boolean
  learning: boolean
  porasuna: boolean
  sleep: boolean
  goodWork: boolean
  cigarettes: boolean
  drugs: boolean
  masturbation: boolean
  travel: boolean
  exercise: boolean
  donation: boolean
}

export default function AnalyticsPage() {
  const [timeFilter, setTimeFilter] = useState("today")
  const [chartData, setChartData] = useState<ChartData[]>([])
  const [pieData, setPieData] = useState<any[]>([])
  const [showSettings, setShowSettings] = useState(false)
  const [chartSettings, setChartSettings] = useState<ChartSettings>({
    prayer: true,
    learning: true,
    porasuna: true,
    sleep: true,
    goodWork: true,
    cigarettes: true,
    drugs: true,
    masturbation: true,
    travel: true,
    exercise: true,
    donation: true,
  })
  const [settingsSaved, setSettingsSaved] = useState(false)
  const router = useRouter()

  useEffect(() => {
    loadAnalyticsData()
    checkNotificationPermission()
    setupActivityReminder()
    loadChartSettings()
  }, [timeFilter])

  const loadChartSettings = () => {
    const savedSettings = localStorage.getItem("analyticsChartSettings")
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings)
        setChartSettings(settings)
      } catch (error) {
        console.error("Error loading chart settings:", error)
      }
    }
  }

  const saveChartSettings = () => {
    try {
      localStorage.setItem("analyticsChartSettings", JSON.stringify(chartSettings))
      setSettingsSaved(true)
      setTimeout(() => setSettingsSaved(false), 2000) // Hide success message after 2 seconds
    } catch (error) {
      console.error("Error saving chart settings:", error)
    }
  }

  const loadAnalyticsData = () => {
    const today = new Date()
    let daysToAnalyze = 1

    switch (timeFilter) {
      case "today":
        daysToAnalyze = 1
        break
      case "week":
        daysToAnalyze = 7
        break
      case "month":
        daysToAnalyze = 30
        break
      case "year":
        daysToAnalyze = 365
        break
    }

    const data: ChartData[] = []
    const pieStats = {
      prayer: 0,
      prayerDays: 0,
      mobileUsage: 0,
      mobileDays: 0,
      learning: 0,
      learningDays: 0,
      porasuna: 0,
      porasunaDays: 0,
      travel: 0,
      travelDays: 0,
      masturbation: 0,
      masturbationDays: 0,
      donation: 0,
      donationDays: 0,
      donationAmount: 0,
      donationPercentage: 0,
      donationPieChartPercentage: 0,
      badDeeds: 0,
      badDeedsDays: 0,
      cigarettes: 0,
      cigaretteDays: 0,
      exercise: 0,
      exerciseDays: 0,
      drugs: 0,
      drugsDays: 0,
      sleep: 0,
      sleepDays: 0,
      goodWork: 0,
      goodWorkDays: 0,
    }

    for (let i = daysToAnalyze - 1; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateKey = date.toISOString().split("T")[0]
      const storedData = localStorage.getItem(`activities_${dateKey}`)

      if (storedData) {
        const activityData: ActivityFormData = JSON.parse(storedData)

        let goodActivitiesCount = 0
        let badActivitiesCount = 0
        const totalGoodActivities = 9 // prayer, learning, porasuna, exercise, travel, donation, sleep, goodWork, reasonable mobile usage

        // Count prayer completions
        let prayerCount = 0
        if (Array.isArray(activityData.prayer)) {
          prayerCount = activityData.prayer.length
          pieStats.prayer += prayerCount
          if (prayerCount > 0) {
            pieStats.prayerDays++
            goodActivitiesCount++
          }
        } else if (typeof activityData.prayer === "object" && activityData.prayer) {
          const prayerData = activityData.prayer as any
          if (prayerData.fajr) prayerCount++
          if (prayerData.dhuhr) prayerCount++
          if (prayerData.asr) prayerCount++
          if (prayerData.maghrib) prayerCount++
          if (prayerData.isha) prayerCount++
          pieStats.prayer += prayerCount
          if (prayerCount > 0) {
            pieStats.prayerDays++
            goodActivitiesCount++
          }
        }

        // Mobile usage
        const mobileHours = activityData.mobileUsage ? Number.parseFloat(activityData.mobileUsage) || 0 : 0
        pieStats.mobileUsage += mobileHours
        if (mobileHours > 0) {
          pieStats.mobileDays++
          if (mobileHours >= 1 && mobileHours <= 6) goodActivitiesCount++
        }

        // Learning
        let learningCount = 0
        if (Array.isArray(activityData.learning)) {
          learningCount = activityData.learning.length
          pieStats.learning += learningCount
          if (learningCount > 0) {
            pieStats.learningDays++
            goodActivitiesCount++
          }
        } else if (activityData.learning && activityData.learning !== "") {
          learningCount = 1
          pieStats.learning += 1
          pieStats.learningDays++
          goodActivitiesCount++
        }

        // Porasuna
        if (activityData.porasuna === "হ্যাঁ") {
          pieStats.porasuna++
          pieStats.porasunaDays++
          goodActivitiesCount++
        }

        // Travel
        if (activityData.travel === "হ্যাঁ") {
          pieStats.travel++
          pieStats.travelDays++
          goodActivitiesCount++
        }

        // Masturbation (negative activity)
        if (activityData.masturbation === "হ্যাঁ") {
          badActivitiesCount++
          pieStats.masturbation++
          pieStats.masturbationDays++
        }

        // Donation with percentage calculation
        const donationAmount = activityData.donation ? Number(activityData.donation) || 0 : 0
        const donationCalc = calculateDonationPercentage(donationAmount) // Calculate donation percentage
        const donationPieChartCalc = calculateDonationForPieChart(donationAmount) // Calculate pie chart percentage
        pieStats.donationAmount += donationAmount
        pieStats.donationPercentage += donationCalc.percentage // Track percentage
        pieStats.donationPieChartPercentage += donationPieChartCalc // Track pie chart percentage
        if (donationAmount > 0) {
          pieStats.donation++
          pieStats.donationDays++
          goodActivitiesCount++
        }

        // Bad deeds (negative activity)
        const badDeedsCount = activityData.badDeeds ? Number.parseInt(activityData.badDeeds) || 0 : 0
        pieStats.badDeeds += badDeedsCount
        if (badDeedsCount > 0) {
          pieStats.badDeedsDays++
          badActivitiesCount++
        }

        // Cigarettes (negative activity)
        if (activityData.cigarette === "হ্যাঁ") {
          badActivitiesCount++
          pieStats.cigarettes++
          pieStats.cigaretteDays++
        }

        // Exercise
        if (activityData.exercise === "হ্যাঁ") {
          pieStats.exercise++
          pieStats.exerciseDays++
          goodActivitiesCount++
        }

        // Drugs (negative activity)
        if (activityData.drugs === "হ্যাঁ") {
          badActivitiesCount++
          pieStats.drugs++
          pieStats.drugsDays++
        }

        const sleepHours = activityData.sleep ? Number(activityData.sleep) || 0 : 0
        pieStats.sleep += sleepHours
        if (sleepHours > 0) {
          pieStats.sleepDays++
          if (sleepHours >= 6 && sleepHours <= 8) goodActivitiesCount++
        }

        // Good work (now numeric)
        const goodWorkCount = Number(activityData.goodWork) || 0
        pieStats.goodWork += goodWorkCount
        if (goodWorkCount > 0) {
          pieStats.goodWorkDays++
          goodActivitiesCount++
        }

        const baseCompletionRate =
          totalGoodActivities > 0 ? Math.round((goodActivitiesCount / totalGoodActivities) * 100) : 0
        const penalty = Math.min(badActivitiesCount * 10, 50)
        const finalCompletionRate = Math.max(0, baseCompletionRate - penalty)

        data.push({
          date: dateKey,
          bengaliDate: date.toLocaleDateString("bn-BD", { day: "numeric", month: "short" }),
          completedActivities: goodActivitiesCount,
          totalActivities: totalGoodActivities,
          completionRate: finalCompletionRate,
          prayer: prayerCount,
          mobileUsage: activityData.mobileUsage || "",
          learning: learningCount > 0 ? 1 : 0,
          porasuna: activityData.porasuna === "হ্যাঁ" ? 1 : 0,
          travel: activityData.travel === "হ্যাঁ" ? 1 : 0,
          masturbation: activityData.masturbation === "হ্যাঁ" ? 1 : 0,
          donation: donationAmount,
          donationPercentage: donationCalc.percentage, // Added donation percentage
          badDeeds: badDeedsCount,
          cigarettes: activityData.cigarette === "হ্যাঁ" ? 1 : 0,
          exercise: activityData.exercise === "হ্যাঁ" ? 1 : 0,
          drugs: activityData.drugs === "হ্যাঁ" ? 1 : 0,
          sleep: sleepHours,
          goodWork: goodWorkCount, // Use numeric count
        })
      } else {
        data.push({
          date: dateKey,
          bengaliDate: date.toLocaleDateString("bn-BD", { day: "numeric", month: "short" }),
          completedActivities: 0,
          totalActivities: 9,
          completionRate: 0,
          prayer: 0,
          mobileUsage: "",
          learning: 0,
          porasuna: 0,
          travel: 0,
          masturbation: 0,
          donation: 0,
          donationPercentage: 0, // Added donation percentage default
          badDeeds: 0,
          cigarettes: 0,
          exercise: 0,
          drugs: 0,
          sleep: 0,
          goodWork: 0, // Default for yes/no
        })
      }
    }

    setChartData(data)

    // Calculate total values for normalization
    const totalPrayer = pieStats.prayer
    const totalLearning = pieStats.learning
    const totalPorasuna = pieStats.porasuna
    const totalExercise = pieStats.exercise
    const totalTravel = pieStats.travel
    const totalDonation = pieStats.donationAmount
    const totalSleep = pieStats.sleep
    const totalGoodWork = pieStats.goodWork
    const totalMobile = pieStats.mobileUsage

    // Calculate normalized values for pie chart (to prevent domination by sleep/mobile)
    const maxValue = Math.max(
      totalPrayer,
      totalLearning,
      totalPorasuna,
      totalExercise,
      totalTravel,
      totalDonation / 100, // Scale down donation
      totalSleep / 4,      // Scale down sleep
      totalGoodWork / 2,   // Scale down good work
      totalMobile / 6      // Scale down mobile usage
    )

    // Create pie chart data with normalized values
    const pieChartData = [
      { 
        name: "নামাজ", 
        value: totalPrayer > 0 ? Math.max(1, (totalPrayer / maxValue) * 10) : 0, 
        rawValue: totalPrayer,
        color: "#10b981", 
        category: "ধর্মীয়" 
      },
      { 
        name: "শিক্ষা", 
        value: totalLearning > 0 ? Math.max(1, (totalLearning / maxValue) * 10) : 0, 
        rawValue: totalLearning,
        color: "#3b82f6", 
        category: "শিক্ষামূলক" 
      },
      { 
        name: "পড়াশুনা", 
        value: totalPorasuna > 0 ? Math.max(1, (totalPorasuna / maxValue) * 10) : 0, 
        rawValue: totalPorasuna,
        color: "#8b5cf6", 
        category: "শিক্ষামূলক" 
      },
      { 
        name: "ব্যায়াম", 
        value: totalExercise > 0 ? Math.max(1, (totalExercise / maxValue) * 10) : 0, 
        rawValue: totalExercise,
        color: "#f59e0b", 
        category: "স্বাস্থ্য" 
      },
      { 
        name: "ভ্রমণ", 
        value: totalTravel > 0 ? Math.max(1, (totalTravel / maxValue) * 10) : 0, 
        rawValue: totalTravel,
        color: "#06b6d4", 
        category: "বিনোদন" 
      },
      { 
        name: "দান", 
        value: totalDonation > 0 ? Math.max(1, (totalDonation / 100 / maxValue) * 10) : 0, 
        rawValue: totalDonation,
        color: "#84cc16", 
        category: "সামাজিক" 
      },
      { 
        name: "ঘুম", 
        value: totalSleep > 0 ? Math.max(1, (totalSleep / 4 / maxValue) * 10) : 0, 
        rawValue: totalSleep,
        color: "#22c55e", 
        category: "স্বাস্থ্য" 
      },
      { 
        name: "ভালো কাজ", 
        value: totalGoodWork > 0 ? Math.max(1, (totalGoodWork / 2 / maxValue) * 10) : 0, 
        rawValue: totalGoodWork,
        color: "#ec4899", 
        category: "সামাজিক" 
      },
      { 
        name: "মোবাইল", 
        value: totalMobile > 0 ? Math.max(1, (totalMobile / 6 / maxValue) * 10) : 0, 
        rawValue: totalMobile,
        color: "#f97316", 
        category: "প্রযুক্তি" 
      },
    ].filter((item) => item.value > 0)

    setPieData(pieChartData)
  }

  const getOverallStats = () => {
    if (chartData.length === 0) return { avgCompletion: 0, totalDays: 0, bestDay: "N/A", worstDay: "N/A" }

    const totalCompletion = chartData.reduce((sum, day) => sum + day.completionRate, 0)
    const avgCompletion = Number((totalCompletion / chartData.length).toFixed(2))

    const bestDay = chartData.reduce((best, current) => (current.completionRate > best.completionRate ? current : best))
    const worstDay = chartData.reduce((worst, current) =>
      current.completionRate < worst.completionRate ? current : worst,
    )

    return {
      avgCompletion,
      totalDays: chartData.length,
      bestDay: bestDay.bengaliDate,
      worstDay: worstDay.bengaliDate,
    }
  }

  const getTodayPerformance = () => {
    const today = new Date().toISOString().split("T")[0]
    const todayData = chartData.find((day) => day.date === today)

    if (!todayData) {
      return {
        completionRate: 0,
        completedActivities: 0,
        totalActivities: 9,
        status: "কোনো ডেটা নেই",
        message: "আজকের জন্য কোনো কার্যক্রম রেকর্ড করা হয়নি।",
      }
    }

    const rate = todayData.completionRate
    let status = ""
    let message = ""

    if (rate >= 80) {
      status = "চমৎকার"
      message = "আজ আপনার পারফরম্যান্স অসাধারণ! এভাবেই চালিয়ে যান।"
    } else if (rate >= 60) {
      status = "ভালো"
      message = "আজকের পারফরম্যান্স ভালো। আরো উন্নতির সুযোগ আছে।"
    } else if (rate >= 40) {
      status = "মাঝারি"
      message = "আজকের পারফরম্যান্স মাঝারি। আরো চেষ্টা করুন।"
    } else if (rate >= 20) {
      status = "দুর্বল"
      message = "আজকের পারফরম্যান্স দুর্বল। কাল আরো ভালো করার চেষ্টা করুন।"
    } else {
      status = "খুবই দুর্বল"
      message = "আজকের পারফরম্যান্স খুবই দুর্বল। নতুন করে শুরু করুন।"
    }

    return {
      completionRate: rate,
      completedActivities: todayData.completedActivities,
      totalActivities: todayData.totalActivities,
      status,
      message,
    }
  }

  const todayPerformance = getTodayPerformance()

  const toggleChartSetting = (key: keyof ChartSettings) => {
    setChartSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const checkNotificationPermission = async () => {
    if ("Notification" in window) {
      if (Notification.permission === "default") {
        const permission = await Notification.requestPermission()
        if (permission === "granted") {
          console.log("[v0] Notification permission granted")
        }
      }
    }
  }

  const setupActivityReminder = () => {
    // Check if user has added any activity today
    const today = new Date().toISOString().split("T")[0]
    const todayData = localStorage.getItem(`activities_${today}`)

    if (!todayData) {
      // Set reminder for 24 hours if no activity added today
      const lastActivityCheck = localStorage.getItem("lastActivityCheck")
      const now = Date.now()

      if (!lastActivityCheck || now - Number.parseInt(lastActivityCheck) > 24 * 60 * 60 * 1000) {
        // Show notification if 24 hours passed without activity
        if (Notification.permission === "granted") {
          new Notification("দৈনিক কার্যক্রম ট্র্যাকার", {
            body: "২৪ ঘন্টা হয়ে গেছে! আজকের কার্যক্রম যোগ করুন।",
            icon: "/favicon.ico",
            badge: "/favicon.ico",
          })
        }
        localStorage.setItem("lastActivityCheck", now.toString())
      }
    } else {
      // Reset the check if activity exists
      localStorage.setItem("lastActivityCheck", Date.now().toString())
    }
  }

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
                <h1 className="text-xl font-bold text-primary">বিশ্লেষণ ও পরিসংখ্যান</h1>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowSettings(!showSettings)}>
                <Settings className="w-4 h-4 mr-2" />
                সেটিংস
              </Button>
            </div>
          </div>
        </header>

        {/* Announcement Banner */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-center">
              <div className="text-center">
                <p className="text-sm text-blue-800 font-medium animate-pulse">
                  📢 এই ওয়েবসাইটের সব তথ্য কেবলমাত্র আপনার ব্রাউজারেই (লোকালভাবে) সংরক্ষিত থাকে; সার্ভারে কোনো ডেটা সেভ হয় না, তাই ব্রাউজারের
                  ডেটা/ক্যাশ ক্লিয়ার করলে বা অন্য ব্রাউজার ব্যবহার করলে সব তথ্য মুছে যাবে—ব্যক্তিগত তথ্য হারানো এড়াতে নিয়মিত ব্যাকআপ নিতে ভুলবেন
                  না।
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Settings Panel */}
          {showSettings && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  চার্ট সেটিংস
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {Object.entries(chartSettings).map(([key, value]) => (
                      <div key={key} className="flex items-center space-x-2">
                        <Switch
                          id={key}
                          checked={value}
                          onCheckedChange={() => toggleChartSetting(key as keyof ChartSettings)}
                        />
                        <label htmlFor={key} className="text-sm font-medium cursor-pointer">
                          {key === "prayer" && "নামাজ"}
                          {key === "learning" && "শিক্ষা"}
                          {key === "porasuna" && "পড়াশুনা"}
                          {key === "sleep" && "ঘুম"}
                          {key === "goodWork" && "ভালো কাজ"}
                          {key === "cigarettes" && "সিগারেট"}
                          {key === "drugs" && "মাদক"}
                          {key === "masturbation" && "হস্তমৈথুন"}
                          {key === "travel" && "ভ্রমণ"}
                          {key === "exercise" && "ব্যায়াম"}
                          {key === "donation" && "দান"}
                        </label>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center space-x-2">
                      {settingsSaved && (
                        <Badge variant="default" className="bg-green-500">
                          সেটিংস সংরক্ষিত হয়েছে!
                        </Badge>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowSettings(false)}
                        className="bg-transparent"
                      >
                        বাতিল
                      </Button>
                      <Button
                        size="sm"
                        onClick={saveChartSettings}
                        className="bg-primary"
                      >
                        সংরক্ষণ করুন
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Time Filter */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                সময়কাল নির্বাচন
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={timeFilter} onValueChange={setTimeFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">আজ</SelectItem>
                  <SelectItem value="week">গত ৭ দিন</SelectItem>
                  <SelectItem value="month">গত ৩০ দিন</SelectItem>
                  <SelectItem value="year">গত ১ বছর</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Overall Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">গড় সম্পূর্ণতা</p>
                    <p className="text-2xl font-bold text-primary">{getOverallStats().avgCompletion}%</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">মোট দিন</p>
                    <p className="text-2xl font-bold text-primary">{getOverallStats().totalDays}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">সেরা দিন</p>
                    <p className="text-lg font-bold text-green-600">{getOverallStats().bestDay}</p>
                  </div>
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    সেরা
                  </Badge>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">দুর্বল দিন</p>
                    <p className="text-lg font-bold text-red-600">{getOverallStats().worstDay}</p>
                  </div>
                  <Badge variant="destructive" className="bg-red-100 text-red-800">
                    দুর্বল
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Completion Rate Trend */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  দৈনিক সম্পূর্ণতার হার
                </CardTitle>
              </CardHeader>
              <CardContent>
                {chartData.length > 0 ? (
                  <div className="w-full h-[250px] sm:h-[300px] md:h-[350px] lg:h-[400px]">
                    {" "}
                    {/* Responsive height */}
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="bengaliDate" />
                        <YAxis />
                        <Tooltip
                          labelFormatter={(label) => `তারিখ: ${label}`}
                          formatter={(value) => [`${value}%`, "সম্পূর্ণতার হার"]}
                        />
                        <Line
                          type="monotone"
                          dataKey="completionRate"
                          stroke="#10b981"
                          strokeWidth={2}
                          dot={{ fill: "#10b981" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-[250px] sm:h-[300px] md:h-[350px] lg:h-[400px] text-muted-foreground">
                    {" "}
                    {/* Responsive height */}
                    কোনো ডেটা পাওয়া যায়নি
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Activity Distribution */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <PieIcon className="w-4 h-4 text-primary" />
                  কার্যক্রমের বিতরণ
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pieData.length > 0 ? (
                  <div className="w-full h-[250px] sm:h-[300px] md:h-[350px] lg:h-[400px]">
                    {" "}
                    {/* Responsive height */}
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius="70%" // Responsive radius
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value, name, props) => {
                            const rawValue = props.payload.rawValue;
                            if (name === "দান") {
                              return [
                                `${rawValue}৳`,
                                name,
                              ]
                            } else if (name === "মোবাইল") {
                              return [
                                `${rawValue.toFixed(1)} ঘন্টা`,
                                name,
                              ]
                            } else if (name === "ঘুম") {
                              return [
                                `${rawValue.toFixed(1)} ঘন্টা`,
                                name,
                              ]
                            } else if (name === "ভালো কাজ") {
                              return [
                                `${rawValue} টি`,
                                name,
                              ]
                            }
                            return [rawValue, name]
                          }}
                        />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-[250px] sm:h-[300px] md:h-[350px] lg:h-[400px] text-muted-foreground">
                    {" "}
                    {/* Responsive height */}
                    কোনো ডেটা পাওয়া যায়নি
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Individual Activity Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Prayer Chart */}
            {chartSettings.prayer && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Activity className="w-4 h-4 text-green-500" />
                    নামাজের প্রবণতা
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <div className="w-full h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px]">
                      {" "}
                      {/* Responsive height */}
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="bengaliDate" />
                          <YAxis />
                          <Tooltip
                            labelFormatter={(label) => `তারিখ: ${label}`}
                            formatter={(value) => [`${value} ওয়াক্ত`, "নামাজ"]}
                          />
                          <Bar dataKey="prayer" fill="#10b981" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px] text-muted-foreground">
                      {" "}
                      {/* Responsive height */}
                      কোনো ডেটা পাওয়া যায়নি
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Learning Chart */}
            {chartSettings.learning && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BookOpen className="w-4 h-4 text-blue-500" />
                    নতুন শিক্ষার প্রবণতা
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <div className="w-full h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px]">
                      {" "}
                      {/* Responsive height */}
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="bengaliDate" />
                          <YAxis />
                          <Tooltip
                            labelFormatter={(label) => `তারিখ: ${label}`}
                            formatter={(value) => [`${value ? "হ্যাঁ" : "না"}`, "শিক্ষা"]}
                          />
                          <Bar dataKey="learning" fill="#3b82f6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px] text-muted-foreground">
                      {" "}
                      {/* Responsive height */}
                      কোনো ডেটا পাওয়া যায়নি
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Porasuna Chart */}
            {chartSettings.porasuna && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <GraduationCap className="w-4 h-4 text-purple-500" />
                    পড়াশুনার প্রবণতা
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <div className="w-full h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px]">
                      {" "}
                      {/* Responsive height */}
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="bengaliDate" />
                          <YAxis />
                          <Tooltip
                            labelFormatter={(label) => `তারিখ: ${label}`}
                            formatter={(value) => [`${value ? "হ্যাঁ" : "না"}`, "পড়াশুনা"]}
                          />
                          <Bar dataKey="porasuna" fill="#8b5cf6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px] text-muted-foreground">
                      {" "}
                      {/* Responsive height */}
                      কোনো ডেটা পাওয়া যায়নি
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Sleep Chart */}
            {chartSettings.sleep && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Clock className="w-4 h-4 text-purple-500" />
                    ঘুমের প্রবণতা
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <div className="w-full h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px]">
                      {" "}
                      {/* Responsive height */}
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="bengaliDate" />
                          <YAxis />
                          <Tooltip
                            labelFormatter={(label) => `তারিখ: ${label}`}
                            formatter={(value) => [`${value} ঘন্টা`, "ঘুম"]}
                          />
                          <Bar dataKey="sleep" fill="#8b5cf6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px] text-muted-foreground">
                      {" "}
                      {/* Responsive height */}
                      কোনো ডেটা পাওয়া যায়নি
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Good Work Chart */}
            {chartSettings.goodWork && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Heart className="w-4 h-4 text-pink-500" />
                    ভালো কাজের প্রবণতা
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <div className="w-full h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px]">
                      {" "}
                      {/* Responsive height */}
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="bengaliDate" />
                          <YAxis />
                          <Tooltip
                            labelFormatter={(label) => `তারিখ: ${label}`}
                            formatter={(value) => [`${value} টি`, "ভালো কাজ"]}
                          />
                          <Bar dataKey="goodWork" fill="#ec4899" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px] text-muted-foreground">
                      {" "}
                      {/* Responsive height */}
                      কোনো ডেটা পাওয়া যায়নি
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Cigarettes Chart */}
            {chartSettings.cigarettes && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Cigarette className="w-4 h-4 text-red-500" />
                    সিগারেটের প্রবণতা
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <div className="w-full h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px]">
                      {" "}
                      {/* Responsive height */}
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="bengaliDate" />
                          <YAxis />
                          <Tooltip
                            labelFormatter={(label) => `তারিখ: ${label}`}
                            formatter={(value) => [`${value ? "হ্যাঁ" : "না"}`, "সিগارেট"]}
                          />
                          <Bar dataKey="cigarettes" fill="#ef4444" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px] text-muted-foreground">
                      {" "}
                      {/* Responsive height */}
                      কোনো ডেটা পাওয়া যায়নি
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Drugs Chart */}
            {chartSettings.drugs && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Activity className="w-4 h-4 text-red-600" />
                    মাদকের প্রবণতা
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <div className="w-full h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px]">
                      {" "}
                      {/* Responsive height */}
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="bengaliDate" />
                          <YAxis />
                          <Tooltip
                            labelFormatter={(label) => `তারিখ: ${label}`}
                            formatter={(value) => [`${value ? "হ্যাঁ" : "না"}`, "মাদক"]}
                          />
                          <Bar dataKey="drugs" fill="#dc2626" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px] text-muted-foreground">
                      {" "}
                      {/* Responsive height */}
                      কোনো ডেটা পাওয়া যায়নি
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Masturbation Chart */}
            {chartSettings.masturbation && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Activity className="w-4 h-4 text-orange-600" />
                    হস্তমৈথুনের প্রবণতা
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <div className="w-full h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px]">
                      {" "}
                      {/* Responsive height */}
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="bengaliDate" />
                          <YAxis />
                          <Tooltip
                            labelFormatter={(label) => `তারিখ: ${label}`}
                            formatter={(value) => [`${value ? "হ্যাঁ" : "না"}`, "হস্তমৈথুন"]}
                          />
                          <Bar dataKey="masturbation" fill="#f97316" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px] text-muted-foreground">
                      {" "}
                      {/* Responsive height */}
                      কোনো ডেটা পাওয়া যায়নি
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Travel Chart */}
            {chartSettings.travel && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Plane className="w-4 h-4 text-indigo-500" />
                    ভ্রমণের প্রবণতা
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <div className="w-full h-[180px] sm:h-[200px] md:h[250px] lg:h-[300px]">
                      {" "}
                      {/* Responsive height */}
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="bengaliDate" />
                          <YAxis />
                          <Tooltip
                            labelFormatter={(label) => `তারিখ: ${label}`}
                            formatter={(value) => [`${value ? "হ্যাঁ" : "না"}`, "ভ্রমণ"]}
                          />
                          <Bar dataKey="travel" fill="#6366f1" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px] text-muted-foreground">
                      {" "}
                      {/* Responsive height */}
                      কোনো ডেটা পাওয়া যায়নি
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Exercise Chart */}
            {chartSettings.exercise && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Dumbbell className="w-4 h-4 text-green-600" />
                    ব্যায়ামের প্রবণতা
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <div className="w-full h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px]">
                      {" "}
                      {/* Responsive height */}
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="bengaliDate" />
                          <YAxis />
                          <Tooltip
                            labelFormatter={(label) => `তারিখ: ${label}`}
                            formatter={(value) => [`${value ? "হ্যাঁ" : "না"}`, "ব্যায়াম"]}
                          />
                          <Bar dataKey="exercise" fill="#16a34a" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px] text-muted-foreground">
                      {" "}
                      {/* Responsive height */}
                      কোনো ডেটা পাওয়া যায়নি
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Donation Chart with Percentage */}
            {chartSettings.donation && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <DollarSign className="w-4 h-4 text-yellow-500" />
                    দানের প্রবণতা ও শতাংশ {/* Updated title to include percentage */}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
                        <div className="text-center">
                          <div className="text-lg font-bold text-yellow-600">
                            {getDonationStats(chartData.map((d) => d.donation)).totalAmount}৳
                          </div>
                          <div className="text-xs text-muted-foreground">মোট দান</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-green-600">
                            {getDonationStats(chartData.map((d) => d.donation)).averagePercentage}%
                          </div>
                          <div className="text-xs text-muted-foreground">গড় শতাংশ</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-600">
                            {getDonationStats(chartData.map((d) => d.donation)).donationDays}
                          </div>
                          <div className="text-xs text-muted-foreground">দান দিবস</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-purple-600">
                            {getDonationStats(chartData.map((d) => d.donation)).bestDay.amount}৳
                          </div>
                          <div className="text-xs text-muted-foreground">সর্বোচ্চ দান</div>
                        </div>
                      </div>

                      <div className="w-full h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={chartData}
                            margin={{
                              top: 20,
                              right: 10,
                              left: 10,
                              bottom: 5,
                            }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="bengaliDate" fontSize={12} interval="preserveStartEnd" />
                            <YAxis fontSize={12} />
                            <Tooltip
                              labelFormatter={(label) => `তারিখ: ${label}`}
                              formatter={(value, name) => {
                                if (name === "donation") return [`${value} টাকা`, "দান"]
                                if (name === "donationPercentage") return [`${value}%`, "দান শতাংশ"]
                                return [value, name]
                              }}
                            />
                            <Bar dataKey="donation" fill="#eab308" name="donation" />
                            <Bar dataKey="donationPercentage" fill="#22c55e" name="donationPercentage" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[180px] sm:h-[200px] md:h-[250px] lg:h-[300px] text-muted-foreground">
                      কোনো ডেটা পাওয়া যায়নি
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </main>

        {/* Today's Performance Summary */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Activity className="w-5 h-5 text-blue-600" />
                আজকের সামগ্রিক পারফরম্যান্স
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                  <p className="text-3xl font-bold text-blue-600">{todayPerformance.completionRate.toFixed(2)}%</p>
                  <p className="text-sm text-gray-600">সম্পূর্ণতার হার</p>
                </div>
                <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                  <p className="text-3xl font-bold text-green-600">
                    {todayPerformance.completedActivities}/{todayPerformance.totalActivities}
                  </p>
                  <p className="text-sm text-gray-600">সম্পন্ন কার্যক্রম</p>
                </div>
                <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                  <Badge
                    variant={todayPerformance.completionRate >= 60 ? "default" : "destructive"}
                    className="text-lg px-4 py-2"
                  >
                    {todayPerformance.status}
                  </Badge>
                  <p className="text-sm text-gray-600 mt-2">আজকের অবস্থা</p>
                </div>
              </div>
              <div className="mt-4 p-4 bg-white rounded-lg shadow-sm">
                <p className="text-center text-gray-700 font-medium">{todayPerformance.message}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  )
}