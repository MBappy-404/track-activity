"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ArrowLeft, Edit, Trash2, Calendar, Filter, Search, Download, Upload, Settings } from "lucide-react"
import { useRouter } from "next/navigation"
import type { ActivityFormData } from "@/components/activity-modal"

interface StoredActivity extends ActivityFormData {
  date: string
  bengaliDate: string
}

export default function DataManagementPage() {
  const [activities, setActivities] = useState<StoredActivity[]>([])
  const [filteredActivities, setFilteredActivities] = useState<StoredActivity[]>([])
  const [dateFilter, setDateFilter] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [editingActivity, setEditingActivity] = useState<StoredActivity | null>(null)
  const [exportRange, setExportRange] = useState("week")
  const [exportFrom, setExportFrom] = useState("")
  const [exportTo, setExportTo] = useState("")
  const [isImporting, setIsImporting] = useState(false)
  const [deleteTargetDate, setDeleteTargetDate] = useState<string | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [infoDialog, setInfoDialog] = useState<{ open: boolean; title: string; message: string }>({
    open: false,
    title: "",
    message: "",
  })
  const router = useRouter()

  useEffect(() => {
    loadAllActivities()
  }, [])

  useEffect(() => {
    filterActivities()
  }, [activities, dateFilter, searchTerm])

  const loadAllActivities = () => {
    const allActivities: StoredActivity[] = []

    // Get all localStorage keys that start with 'activities_'
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith("activities_")) {
        const dateKey = key.replace("activities_", "")
        const storedData = localStorage.getItem(key)

        if (storedData) {
          try {
            const activityData: ActivityFormData = JSON.parse(storedData)
            const date = new Date(dateKey)

            allActivities.push({
              ...activityData,
              date: dateKey,
              bengaliDate: date.toLocaleDateString("bn-BD", {
                day: "numeric",
                month: "long",
                year: "numeric",
              }),
            })
          } catch (error) {
            console.error("Error parsing activity data:", error)
          }
        }
      }
    }

    // Sort by date (newest first)
    allActivities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    setActivities(allActivities)
  }

  const filterActivities = () => {
    let filtered = activities

    if (dateFilter) {
      filtered = filtered.filter((activity) => activity.date === dateFilter)
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (activity) =>
          activity.bengaliDate.includes(searchTerm) ||
          activity.date.includes(searchTerm) ||
          (Array.isArray(activity.prayer) ? activity.prayer.join(" ") : activity.prayer?.toString() || "").includes(
            searchTerm,
          ) ||
          activity.mobileUsage?.includes(searchTerm) ||
          (Array.isArray(activity.learning)
            ? activity.learning.join(" ")
            : activity.learning?.toString() || ""
          ).includes(searchTerm) ||
          activity.cigarettes?.includes(searchTerm) ||
          activity.drugs?.includes(searchTerm) ||
          activity.masturbation?.includes(searchTerm) ||
          activity.exercise?.includes(searchTerm) ||
          activity.travel?.includes(searchTerm) ||
          activity.donation?.includes(searchTerm) ||
          activity.badDeeds?.includes(searchTerm) ||
          activity.porasuna?.includes(searchTerm),
      )
    }

    setFilteredActivities(filtered)
  }

  const deleteActivity = (date: string) => {
    setDeleteTargetDate(date)
    setShowDeleteDialog(true)
  }

  const confirmDelete = () => {
    if (deleteTargetDate) {
      localStorage.removeItem(`activities_${deleteTargetDate}`)
      setShowDeleteDialog(false)
      setDeleteTargetDate(null)
      loadAllActivities()
      setInfoDialog({ open: true, title: "ডিলিট সম্পন্ন", message: "নির্বাচিত দিনের ডেটা মুছে ফেলা হয়েছে।" })
    }
  }

  const getDateKeysInRange = (range: string, from?: string, to?: string): string[] => {
    const keys: string[] = []
    // Collect all keys first
    const allKeys: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith("activities_")) {
        allKeys.push(key.replace("activities_", ""))
      }
    }
    if (range === "custom" && from && to) {
      const start = new Date(from)
      const end = new Date(to)
      end.setHours(23, 59, 59, 999)
      for (const d of allKeys) {
        const dt = new Date(d)
        if (!Number.isNaN(dt.getTime()) && dt >= start && dt <= end) keys.push(d)
      }
      return keys.sort()
    }
    if (range === "all") return allKeys.sort()
    const today = new Date()
    let days = 7
    if (range === "today") days = 1
    if (range === "week") days = 7
    if (range === "month") days = 30
    if (range === "year") days = 365
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const key = d.toISOString().split("T")[0]
      keys.push(key)
    }
    return keys
  }

  const exportDataAsJSON = (range: string, from?: string, to?: string) => {
    try {
      const dateKeys = getDateKeysInRange(range, from, to)
      const items: Record<string, ActivityFormData> = {}
      for (const dateKey of dateKeys) {
        const raw = localStorage.getItem(`activities_${dateKey}`)
        if (raw) {
          try {
            items[dateKey] = JSON.parse(raw)
          } catch {}
        }
      }
      const payload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        range: { type: range, from: from || null, to: to || null },
        activities: items,
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      const filenameSuffix = range === "custom" && from && to ? `${from}_to_${to}` : range
      a.download = `activity-export-${filenameSuffix}-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error("Export failed", e)
      setInfoDialog({ open: true, title: "এক্সপোর্ট ব্যর্থ", message: "এক্সপোর্ট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।" })
    }
  }

  const importDataFromJSON = async (file: File) => {
    setIsImporting(true)
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      // Accept two shapes:
      // 1) { version, activities: { [date]: ActivityFormData } }
      // 2) { [date]: ActivityFormData }
      const activitiesMap: Record<string, ActivityFormData> = parsed?.activities || parsed
      if (!activitiesMap || typeof activitiesMap !== "object") {
        throw new Error("Invalid file format")
      }
      let imported = 0
      Object.entries(activitiesMap).forEach(([dateKey, data]) => {
        try {
          if (dateKey && typeof data === "object" && data) {
            localStorage.setItem(`activities_${dateKey}`, JSON.stringify(data))
            imported++
          }
        } catch {}
      })
      loadAllActivities()
      setInfoDialog({ open: true, title: "ইমপোর্ট সম্পন্ন", message: `${imported} টি এন্ট্রি ইমপোর্ট হয়েছে।` })
    } catch (e) {
      console.error("Import failed", e)
      setInfoDialog({ open: true, title: "ইমপোর্ট ব্যর্থ", message: "ইমপোর্ট করতে সমস্যা হয়েছে। ফাইল ফরম্যাট যাচাই করুন।" })
    } finally {
      setIsImporting(false)
    }
  }

  const editActivity = (activity: StoredActivity) => {
    setEditingActivity(activity)
  }

  const saveEditedActivity = () => {
    if (editingActivity) {
      const { date, bengaliDate, ...activityData } = editingActivity
      try {
        localStorage.setItem(`activities_${date}`, JSON.stringify(activityData))
        setEditingActivity(null)
        loadAllActivities()
      } catch (error) {
        console.error("Error saving activity:", error)
        alert("ডেটা সংরক্ষণে সমস্যা হয়েছে। আবার চেষ্টা করুন।")
      }
    }
  }

  const getActivitySummary = (activity: StoredActivity) => {
    const summary = []

    if (Array.isArray(activity.prayer) && activity.prayer.length > 0) {
      summary.push(`নামাজ: ${activity.prayer.length} ওয়াক্ত`)
    }

    if (activity.mobileUsage) {
      summary.push(`মোবাইল: ${activity.mobileUsage} ঘন্টা`)
    }

    if (Array.isArray(activity.learning) && activity.learning.length > 0) {
      summary.push(`শিক্ষা: ${activity.learning.length} টি`)
    }

    if (activity.porasuna === "হ্যাঁ") {
      summary.push("পড়াশুনা: হ্যাঁ")
    }

    if (activity.sleep) {
      summary.push(`ঘুম: ${activity.sleep} ঘন্টা`)
    }

    if (activity.goodWork && Number(activity.goodWork) > 0) {
      summary.push(`ভালো কাজ: ${activity.goodWork} টি`)
    }

    if (activity.cigarettes === "হ্যাঁ") {
      summary.push("সিগারেট: হ্যাঁ")
    }

    if (activity.drugs === "হ্যাঁ") {
      summary.push("মাদক: হ্যাঁ")
    }

    if (activity.masturbation === "হ্যাঁ") {
      summary.push("হস্তমৈথুন: হ্যাঁ")
    }

    if (activity.exercise === "হ্যাঁ") {
      summary.push("ব্যায়াম: হ্যাঁ")
    }

    if (activity.travel === "হ্যাঁ") {
      summary.push("ভ্রমণ: হ্যাঁ")
    }

    if (activity.donation && Number(activity.donation) > 0) {
      summary.push(`দান: ${activity.donation} টাকা`)
    }

    if (activity.badDeeds && Number(activity.badDeeds) > 0) {
      summary.push(`খারাপ কাজ: ${activity.badDeeds} বার`)
    }

    return summary.join(", ") || "কোনো ডেটা নেই"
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
                <h1 className="text-xl font-bold text-primary">ডেটা ব্যবস্থাপনা</h1>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Import/Export */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" /> উন্নত ডেটা অপশন
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="text-sm font-medium">ডেটা এক্সপোর্ট</div>
                  <div className="grid grid-cols-2 gap-2 max-w-[400px]">
                    <Select value={exportRange} onValueChange={setExportRange}>
                      <SelectTrigger>
                        <SelectValue placeholder="সময়কাল বাছাই করুন" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="today">আজ</SelectItem>
                        <SelectItem value="week">এই সপ্তাহ</SelectItem>
                        <SelectItem value="month">এই মাস</SelectItem>
                        <SelectItem value="year">এই বছর</SelectItem>
                        <SelectItem value="all">সব</SelectItem>
                        <SelectItem value="custom">কাস্টম</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={() => exportDataAsJSON(exportRange, exportFrom, exportTo)}
                      className="flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" /> JSON এক্সপোর্ট
                    </Button>
                  </div>
                  {exportRange === "custom" && (
                    <div className="grid grid-cols-2 gap-2">
                      <Input type="date" value={exportFrom} onChange={(e) => setExportFrom(e.target.value)} />
                      <Input type="date" value={exportTo} onChange={(e) => setExportTo(e.target.value)} />
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">JSON ফাইল ডাউনলোড হবে—পরে ইমপোর্ট করে পুনরুদ্ধার করতে পারবেন।</p>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-medium">ডেটা ইমপোর্ট</div>
                  <div className="flex items-center gap-2">
                    <label  className="inline-flex items-center shadow-sm rounded-sm p-1  font-semibold bg-green-100 shadow-gary-300 gap-2 text-sm cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>JSON ফাইল নির্বাচন করুন</span>
                      <input
                        type="file"
                        accept="application/json,.json"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) importDataFromJSON(file)
                        }}
                        className="hidden"
                      />
                    </label>
                    <Button variant="outline" size="sm" onClick={loadAllActivities} className="bg-transparent">
                      রিফ্রেশ
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    ইমপোর্ট করলে ফাইলে থাকা তারিখ অনুযায়ী ডেটা লোকাল স্টোরেজে সংরক্ষিত হবে।
                  </p>
                  {isImporting && <p className="text-xs">ইমপোর্ট হচ্ছে...</p>}
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Filters */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="w-5 h-5" />
                ফিল্টার ও অনুসন্ধান
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">তারিখ অনুযায়ী ফিল্টার</label>
                  <Input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">অনুসন্ধান</label>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                    <Input
                      placeholder="তারিখ বা কার্যক্রম অনুসন্ধান করুন..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" onClick={() => setDateFilter("")}>
                  তারিখ ফিল্টার মুছুন
                </Button>
                <Button variant="outline" size="sm" onClick={() => setSearchTerm("")}>
                  অনুসন্ধান মুছুন
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Activities List */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">সংরক্ষিত কার্যক্রম ({filteredActivities.length})</h2>
              <Badge variant="outline">{activities.length} মোট এন্ট্রি</Badge>
            </div>

            {filteredActivities.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">কোনো ডেটা পাওয়া যায়নি</p>
                </CardContent>
              </Card>
            ) : (
              filteredActivities.map((activity) => (
                <Card key={activity.date}>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-base">{activity.bengaliDate}</CardTitle>
                        <p className="text-sm text-muted-foreground">{activity.date}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => editActivity(activity)}>
                          <Edit className="w-4 h-4 mr-1" />
                          সম্পাদনা
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => deleteActivity(activity.date)}>
                          <Trash2 className="w-4 h-4 mr-1" />
                          মুছুন
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{getActivitySummary(activity)}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </main>

        {/* Edit Modal */}
        {editingActivity && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <CardTitle>কার্যক্রম সম্পাদনা - {editingActivity.bengaliDate}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="text-sm font-medium mb-3 block">নামাজ</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { key: "fajr", name: "ফজর" },
                      { key: "dhuhr", name: "যুহর" },
                      { key: "asr", name: "আসর" },
                      { key: "maghrib", name: "মাগরিব" },
                      { key: "isha", name: "এশা" },
                    ].map((prayer) => {
                      const prayerArray = Array.isArray(editingActivity.prayer) ? editingActivity.prayer : []
                      const isSelected = prayerArray.includes(prayer.key)

                      return (
                        <div
                          key={prayer.key}
                          onClick={() => {
                            const currentPrayers = Array.isArray(editingActivity.prayer) ? editingActivity.prayer : []
                            const newPrayers = isSelected
                              ? currentPrayers.filter((p) => p !== prayer.key)
                              : [...currentPrayers, prayer.key]

                            setEditingActivity({
                              ...editingActivity,
                              prayer: newPrayers,
                            })
                          }}
                          className={`
                            flex items-center justify-center p-3 rounded-lg border-2 transition-all cursor-pointer hover:bg-muted/50
                            ${
                              isSelected
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-muted hover:border-primary/50"
                            }
                          `}
                        >
                          <span className="font-medium text-sm">{prayer.name}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-3 block">শিক্ষার বিষয়সমূহ</label>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="নতুন শেখা বিষয় যোগ করুন"
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            const input = e.target as HTMLInputElement
                            const value = input.value.trim()
                            if (value) {
                              const currentLearning = Array.isArray(editingActivity.learning)
                                ? editingActivity.learning
                                : []
                              setEditingActivity({
                                ...editingActivity,
                                learning: [...currentLearning, value],
                              })
                              input.value = ""
                            }
                          }
                        }}
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={(e) => {
                          const input = (e.target as HTMLElement).parentElement?.querySelector(
                            "input",
                          ) as HTMLInputElement
                          const value = input?.value.trim()
                          if (value) {
                            const currentLearning = Array.isArray(editingActivity.learning)
                              ? editingActivity.learning
                              : []
                            setEditingActivity({
                              ...editingActivity,
                              learning: [...currentLearning, value],
                            })
                            input.value = ""
                          }
                        }}
                      >
                        যোগ করুন
                      </Button>
                    </div>

                    {Array.isArray(editingActivity.learning) && editingActivity.learning.length > 0 && (
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {editingActivity.learning.map((item, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-md">
                            <span className="flex-1 text-sm">
                              {index + 1}. {item}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const currentLearning = Array.isArray(editingActivity.learning)
                                  ? editingActivity.learning
                                  : []
                                setEditingActivity({
                                  ...editingActivity,
                                  learning: currentLearning.filter((_, i) => i !== index),
                                })
                              }}
                            >
                              মুছুন
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">মোবাইল ব্যবহার (ঘন্টা)</label>
                    <Input
                      type="number"
                      step="0.5"
                      min="0"
                      max="24"
                      value={editingActivity.mobileUsage || ""}
                      onChange={(e) =>
                        setEditingActivity({
                          ...editingActivity,
                          mobileUsage: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">পড়াশুনা</label>
                    <Select
                      value={editingActivity.porasuna || "না"}
                      onValueChange={(value) =>
                        setEditingActivity({
                          ...editingActivity,
                          porasuna: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="হ্যাঁ">হ্যাঁ</SelectItem>
                        <SelectItem value="না">না</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">ঘুম (ঘন্টা)</label>
                    <Input
                      type="number"
                      step="0.5"
                      min="0"
                      max="24"
                      value={editingActivity.sleep || ""}
                      onChange={(e) =>
                        setEditingActivity({
                          ...editingActivity,
                          sleep: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">দান (টাকা)</label>
                    <Input
                      type="number"
                      min="0"
                      value={editingActivity.donation || ""}
                      onChange={(e) =>
                        setEditingActivity({
                          ...editingActivity,
                          donation: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">খারাপ কাজ (সংখ্যা)</label>
                    <Input
                      type="number"
                      min="0"
                      value={editingActivity.badDeeds || ""}
                      onChange={(e) =>
                        setEditingActivity({
                          ...editingActivity,
                          badDeeds: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">সিগারেট সেবন</label>
                    <Select
                      value={editingActivity.cigarettes || editingActivity.cigarette || "না"}
                      onValueChange={(value) =>
                        setEditingActivity({
                          ...editingActivity,
                          cigarettes: value,
                          cigarette: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="হ্যাঁ">হ্যাঁ</SelectItem>
                        <SelectItem value="না">না</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">মাদক সেবন</label>
                    <Select
                      value={editingActivity.drugs || "না"}
                      onValueChange={(value) =>
                        setEditingActivity({
                          ...editingActivity,
                          drugs: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="হ্যাঁ">হ্যাঁ</SelectItem>
                        <SelectItem value="না">না</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">হস্তমৈথুন</label>
                    <Select
                      value={editingActivity.masturbation || "না"}
                      onValueChange={(value) =>
                        setEditingActivity({
                          ...editingActivity,
                          masturbation: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="হ্যাঁ">হ্যাঁ</SelectItem>
                        <SelectItem value="না">না</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">ব্যায়াম/জিম</label>
                    <Select
                      value={editingActivity.exercise || "না"}
                      onValueChange={(value) =>
                        setEditingActivity({
                          ...editingActivity,
                          exercise: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="হ্যাঁ">হ্যাঁ</SelectItem>
                        <SelectItem value="না">না</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">ভ্রমণ</label>
                    <Select
                      value={editingActivity.travel || "না"}
                      onValueChange={(value) =>
                        setEditingActivity({
                          ...editingActivity,
                          travel: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="হ্যাঁ">হ্যাঁ</SelectItem>
                        <SelectItem value="না">না</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">ভালো কাজ (সংখ্যা)</label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={editingActivity.goodWork || ""}
                      onChange={(e) =>
                        setEditingActivity({
                          ...editingActivity,
                          goodWork: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <Button onClick={saveEditedActivity} className="flex-1 order-2 sm:order-1">
                    সংরক্ষণ করুন
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setEditingActivity(null)}
                    className="flex-1 order-1 sm:order-2"
                  >
                    বাতিল
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Delete Confirm Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>ডিলিট নিশ্চিত করুন</DialogTitle>
            <DialogDescription>
              আপনি কি নিশ্চিত যে {deleteTargetDate} দিনের ডেটা মুছে ফেলতে চান? এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)} className="bg-transparent">
              বাতিল
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              মুছে ফেলুন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Info Dialog */}
      <Dialog open={infoDialog.open} onOpenChange={(open) => setInfoDialog((prev) => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>{infoDialog.title}</DialogTitle>
            <DialogDescription>{infoDialog.message}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setInfoDialog({ open: false, title: "", message: "" })}>ঠিক আছে</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AuthGuard>
  )
}
