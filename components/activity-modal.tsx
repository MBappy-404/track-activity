"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Calendar, Save, X, Plus, Trash2, Check } from "lucide-react"

interface ActivityModalProps {
  isOpen: boolean
  onClose: () => void
  activityId: string
  activityName: string
  onSave: (data: ActivityFormData) => void
  existingData?: ActivityFormData | null
}

export interface ActivityFormData {
  id: string
  date: string
  prayer: string[]
  mobileUsage: string
  learning: string[]
  porasuna: string
  travel: string
  masturbation: string
  donation: string
  badDeeds: string
  cigarette: string
  exercise: string
  drugs: string
  sleep: string
  goodWork: string
}

export function ActivityModal({ isOpen, onClose, activityId, activityName, onSave, existingData }: ActivityModalProps) {
  const [formData, setFormData] = useState<ActivityFormData>({
    id: activityId,
    date: new Date().toISOString().split("T")[0],
    prayer: [],
    mobileUsage: "",
    learning: [],
    porasuna: "না",
    travel: "না",
    masturbation: "না",
    donation: "",
    badDeeds: "0",
    cigarette: "না",
    exercise: "না",
    drugs: "না",
    sleep: "",
    goodWork: "না",
  })

  const [newLearningItem, setNewLearningItem] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const prayerTimes = [
    { key: "fajr", name: "ফজর" },
    { key: "dhuhr", name: "যুহর" },
    { key: "asr", name: "আসর" },
    { key: "maghrib", name: "মাগরিব" },
    { key: "isha", name: "এশা" },
  ]

  useEffect(() => {
    if (existingData) {
      let prayerData: string[] = []
      if (Array.isArray(existingData.prayer)) {
        prayerData = existingData.prayer
      } else if (typeof existingData.prayer === "object" && existingData.prayer) {
        prayerData = Object.entries(existingData.prayer)
          .filter(([_, value]) => value && value !== "0" && value !== "")
          .map(([key, _]) => key)
      }

      setFormData({
        ...existingData,
        prayer: prayerData,
        learning: Array.isArray(existingData.learning)
          ? existingData.learning
          : existingData.learning
            ? [existingData.learning]
            : [],
        porasuna: existingData.porasuna || "না",
        cigarette: existingData.cigarette || "না",
        exercise: existingData.exercise || "না",
        drugs: existingData.drugs || "না",
        sleep: existingData.sleep || "",
        goodWork: existingData.goodWork || "0",
      })
    } else {
      setFormData({
        id: activityId,
        date: new Date().toISOString().split("T")[0],
        prayer: [],
        mobileUsage: "",
        learning: [],
        porasuna: "না",
        travel: "না",
        masturbation: "না",
        donation: "",
        badDeeds: "0",
        cigarette: "না",
        exercise: "না",
        drugs: "না",
        sleep: "",
        goodWork: "0",
      })
    }
  }, [activityId, existingData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    setTimeout(() => {
      onSave(formData)
      setIsLoading(false)
      onClose()
    }, 500)
  }

  const handleInputChange = (field: keyof ActivityFormData, value: string | string[] | object) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const togglePrayer = (prayerKey: string) => {
    setFormData((prev) => ({
      ...prev,
      prayer: prev.prayer.includes(prayerKey)
        ? prev.prayer.filter((p) => p !== prayerKey)
        : [...prev.prayer, prayerKey],
    }))
  }

  const addLearningItem = () => {
    if (newLearningItem.trim()) {
      setFormData((prev) => ({
        ...prev,
        learning: [...prev.learning, newLearningItem.trim()],
      }))
      setNewLearningItem("")
    }
  }

  const removeLearningItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      learning: prev.learning.filter((_, i) => i !== index),
    }))
  }

  const getBengaliDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("bn-BD", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Calendar className="w-5 h-5 text-primary" />
            আজকের কার্যক্রম যোগ করুন
          </DialogTitle>
          <DialogDescription>{getBengaliDate(formData.date)} তারিখের জন্য আপনার দৈনিক কার্যক্রমের তথ্য দিন।</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Date Field */}
          <div className="space-y-2">
            <Label htmlFor="date" className="text-sm font-medium">
              তারিখ
            </Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => handleInputChange("date", e.target.value)}
              className="w-full cursor-pointer"
            />
          </div>

          <div className="space-y-4">
            <Label className="text-sm font-medium">আজ কোন নামাজগুলো পড়েছেন?</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {prayerTimes.map((prayer) => (
                <div
                  key={prayer.key}
                  onClick={() => togglePrayer(prayer.key)}
                  className={`
                    flex items-center justify-between p-3 rounded-lg border-2 transition-all cursor-pointer hover:bg-muted/50
                    ${
                      formData.prayer.includes(prayer.key)
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-muted hover:border-primary/50"
                    }
                  `}
                >
                  <span className="font-medium">{prayer.name}</span>
                  {formData.prayer.includes(prayer.key) && <Check className="w-5 h-5 text-primary" />}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">যে নামাজগুলো পড়েছেন সেগুলোতে ক্লিক করুন</p>
          </div>

          {/* Mobile Usage Field - Modified to hourly tracking */}
          <div className="space-y-2">
            <Label htmlFor="mobileUsage" className="text-sm font-medium">
              মোবাইল কত ঘন্টা ব্যবহার করেছেন?
            </Label>
            <Input
              id="mobileUsage"
              type="number"
              step="0.5"
              min="0"
              max="24"
              value={formData.mobileUsage}
              onChange={(e) => handleInputChange("mobileUsage", e.target.value)}
              onKeyPress={(e) => {
                if (
                  !/[0-9.]/.test(e.key) &&
                  e.key !== "Backspace" &&
                  e.key !== "Delete" &&
                  e.key !== "Tab" &&
                  e.key !== "Enter"
                ) {
                  e.preventDefault()
                }
              }}
              placeholder="যেমন: ৩.৫ ঘন্টা"
              className="w-full cursor-pointer"
            />
          </div>

          {/* Learning Field - Modified to list-based input */}
          <div className="space-y-2">
            <Label htmlFor="learning" className="text-sm font-medium">
              আজ নতুন কি শিখেছেন?
            </Label>
            <div className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={newLearningItem}
                  onChange={(e) => setNewLearningItem(e.target.value)}
                  placeholder="নতুন শেখা বিষয় লিখুন"
                  className="flex-1 cursor-pointer"
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addLearningItem())}
                />
                <Button type="button" onClick={addLearningItem} size="sm" className="cursor-pointer">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {formData.learning.length > 0 && (
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {formData.learning.map((item, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-md">
                      <span className="flex-1 text-sm">
                        {index + 1}. {item}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeLearningItem(index)}
                        className="cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Porasuna Field */}
          <div className="space-y-2">
            <Label htmlFor="porasuna" className="text-sm font-medium">
              আজ পড়াশুনা করেছেন?
            </Label>
            <Select value={formData.porasuna} onValueChange={(value) => handleInputChange("porasuna", value)}>
              <SelectTrigger className="w-full cursor-pointer">
                <SelectValue placeholder="বেছে নিন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="হ্যাঁ" className="cursor-pointer">
                  হ্যাঁ
                </SelectItem>
                <SelectItem value="না" className="cursor-pointer">
                  না
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Travel Field */}
          <div className="space-y-2">
            <Label htmlFor="travel" className="text-sm font-medium">
              আজ কোথাও ঘুরতে গিয়েছেন?
            </Label>
            <Select value={formData.travel} onValueChange={(value) => handleInputChange("travel", value)}>
              <SelectTrigger className="w-full cursor-pointer">
                <SelectValue placeholder="বেছে নিন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="হ্যাঁ" className="cursor-pointer">
                  হ্যাঁ
                </SelectItem>
                <SelectItem value="না" className="cursor-pointer">
                  না
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Masturbation Field */}
          <div className="space-y-2">
            <Label htmlFor="masturbation" className="text-sm font-medium">
              আজ মাস্টারবেশন হয়েছে?
            </Label>
            <Select value={formData.masturbation} onValueChange={(value) => handleInputChange("masturbation", value)}>
              <SelectTrigger className="w-full cursor-pointer">
                <SelectValue placeholder="বেছে নিন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="হ্যাঁ" className="cursor-pointer">
                  হ্যাঁ
                </SelectItem>
                <SelectItem value="না" className="cursor-pointer">
                  না
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Donation Field */}
          <div className="space-y-2">
            <Label htmlFor="donation" className="text-sm font-medium">
              আজ কতটুকু দান করেছেন? (টাকায়)
            </Label>
            <Input
              id="donation"
              type="number"
              min="0"
              value={formData.donation}
              onChange={(e) => handleInputChange("donation", e.target.value)}
              onKeyPress={(e) => {
                if (
                  !/[0-9]/.test(e.key) &&
                  e.key !== "Backspace" &&
                  e.key !== "Delete" &&
                  e.key !== "Tab" &&
                  e.key !== "Enter"
                ) {
                  e.preventDefault()
                }
              }}
              placeholder="যেমন: ১০০"
              className="w-full cursor-pointer"
            />
          </div>

          {/* Bad Deeds Field */}
          <div className="space-y-2">
            <Label htmlFor="badDeeds" className="text-sm font-medium">
              আজ কতবার খারাপ কাজ করেছেন?
            </Label>
            <Input
              id="badDeeds"
              type="number"
              min="0"
              max="100"
              value={formData.badDeeds}
              onChange={(e) => handleInputChange("badDeeds", e.target.value)}
              onKeyPress={(e) => {
                if (
                  !/[0-9]/.test(e.key) &&
                  e.key !== "Backspace" &&
                  e.key !== "Delete" &&
                  e.key !== "Tab" &&
                  e.key !== "Enter"
                ) {
                  e.preventDefault()
                }
              }}
              placeholder="সংখ্যায় লিখুন"
              className="w-full cursor-pointer"
            />
          </div>

          {/* Cigarette Field */}
          <div className="space-y-2">
            <Label htmlFor="cigarette" className="text-sm font-medium">
              সিগারেট খেয়েছো?
            </Label>
            <Select value={formData.cigarette} onValueChange={(value) => handleInputChange("cigarette", value)}>
              <SelectTrigger className="w-full cursor-pointer">
                <SelectValue placeholder="বেছে নিন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="হ্যাঁ" className="cursor-pointer">
                  হ্যাঁ
                </SelectItem>
                <SelectItem value="না" className="cursor-pointer">
                  না
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Exercise Field */}
          <div className="space-y-2">
            <Label htmlFor="exercise" className="text-sm font-medium">
              ব্যায়াম / জিম করেছেন?
            </Label>
            <Select value={formData.exercise} onValueChange={(value) => handleInputChange("exercise", value)}>
              <SelectTrigger className="w-full cursor-pointer">
                <SelectValue placeholder="বেছে নিন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="হ্যাঁ" className="cursor-pointer">
                  হ্যাঁ
                </SelectItem>
                <SelectItem value="না" className="cursor-pointer">
                  না
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Drugs Field */}
          <div className="space-y-2">
            <Label htmlFor="drugs" className="text-sm font-medium">
              মাদক / নেশাজাতীয় কিছু নিয়েছেন?
            </Label>
            <Select value={formData.drugs} onValueChange={(value) => handleInputChange("drugs", value)}>
              <SelectTrigger className="w-full cursor-pointer">
                <SelectValue placeholder="বেছে নিন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="হ্যাঁ" className="cursor-pointer">
                  হ্যাঁ
                </SelectItem>
                <SelectItem value="না" className="cursor-pointer">
                  না
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sleep Field */}
          <div className="space-y-2">
            <Label htmlFor="sleep" className="text-sm font-medium">
              আজ কত ঘন্টা ঘুমিয়েছেন?
            </Label>
            <Input
              id="sleep"
              type="number"
              step="0.5"
              min="0"
              max="24"
              value={formData.sleep}
              onChange={(e) => handleInputChange("sleep", e.target.value)}
              onKeyPress={(e) => {
                if (
                  !/[0-9.]/.test(e.key) &&
                  e.key !== "Backspace" &&
                  e.key !== "Delete" &&
                  e.key !== "Tab" &&
                  e.key !== "Enter"
                ) {
                  e.preventDefault()
                }
              }}
              placeholder="যেমন: ৮ ঘন্টা"
              className="w-full cursor-pointer"
            />
          </div>

          {/* Good Work Field - Changed to numeric input */}
          <div className="space-y-2">
            <Label htmlFor="goodWork" className="text-sm font-medium">
              আজ কতটি ভালো কাজ করেছেন?
            </Label>
            <Input
              id="goodWork"
              type="number"
              min="0"
              max="100"
              value={formData.goodWork}
              onChange={(e) => handleInputChange("goodWork", e.target.value)}
              onKeyPress={(e) => {
                if (
                  !/[0-9]/.test(e.key) &&
                  e.key !== "Backspace" &&
                  e.key !== "Delete" &&
                  e.key !== "Tab" &&
                  e.key !== "Enter"
                ) {
                  e.preventDefault()
                }
              }}
              placeholder="সংখ্যায় লিখুন"
              className="w-full cursor-pointer"
            />
          </div>

          <DialogFooter className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="cursor-pointer bg-transparent"
            >
              <X className="w-4 h-4 mr-2" />
              বাতিল
            </Button>
            <Button type="submit" disabled={isLoading} className="cursor-pointer">
              <Save className="w-4 h-4 mr-2" />
              {isLoading ? "সংরক্ষণ করা হচ্ছে..." : "সংরক্ষণ করুন"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
