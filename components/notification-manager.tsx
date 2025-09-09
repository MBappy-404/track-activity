"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bell, BellOff, Clock } from "lucide-react"

export function NotificationManager() {
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>("default")
  const [reminderEnabled, setReminderEnabled] = useState(false)

  useEffect(() => {
    if ("Notification" in window) {
      setNotificationPermission(Notification.permission)
    }

    const reminderSetting = localStorage.getItem("reminderEnabled")
    setReminderEnabled(reminderSetting === "true")

    if (reminderSetting === "true") {
      setupDailyReminder()
    }
  }, [])

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission()
      setNotificationPermission(permission)

      if (permission === "granted") {
        new Notification("দৈনিক কার্যক্রম ট্র্যাকার", {
          body: "নোটিফিকেশন সফলভাবে চালু হয়েছে!",
          icon: "/favicon.ico",
        })
      }
    }
  }

  const toggleReminder = () => {
    const newState = !reminderEnabled
    setReminderEnabled(newState)
    localStorage.setItem("reminderEnabled", newState.toString())

    if (newState && notificationPermission === "granted") {
      setupDailyReminder()
    }
  }

  const setupDailyReminder = () => {
    // Clear existing reminders
    const existingReminder = localStorage.getItem("dailyReminderId")
    if (existingReminder) {
      clearInterval(Number.parseInt(existingReminder))
    }

    // Check every 5 minutes if it's time for reminder
    const reminderId = setInterval(() => {
      const now = new Date()
      const currentHour = now.getHours()
      const currentMinute = now.getMinutes()
      
      // Check at 9 AM, 2 PM, and 8 PM (with 5-minute window)
      const reminderTimes = [9, 14, 20]
      
      if (reminderTimes.includes(currentHour) && currentMinute >= 0 && currentMinute <= 5) {
        checkAndSendReminder()
      }
    }, 300000) // Check every 5 minutes

    localStorage.setItem("dailyReminderId", reminderId.toString())
  }

  const checkAndSendReminder = () => {
    const today = new Date().toISOString().split("T")[0]
    const todayData = localStorage.getItem(`activities_${today}`)
    const lastNotification = localStorage.getItem(`lastNotification_${today}`)

    // Only send one notification per day
    if (!todayData && !lastNotification && notificationPermission === "granted" && reminderEnabled) {
      new Notification("দৈনিক কার্যক্রম ট্র্যাকার", {
        body: "আজকের কার্যক্রম এখনও যোগ করেননি। এখনই যোগ করুন!",
        icon: "/favicon.ico",
        badge: "/favicon.ico",
        requireInteraction: true,
      })
      
      // Mark notification as sent for today
      localStorage.setItem(`lastNotification_${today}`, "sent")
    }
  }

  const sendTestNotification = () => {
    if (notificationPermission === "granted") {
      new Notification("দৈনিক কার্যক্রম ট্র্যাকার - টেস্ট", {
        body: "এটি একটি টেস্ট নোটিফিকেশন। আপনার নোটিফিকেশন সিস্টেম কাজ করছে!",
        icon: "/favicon.ico",
        badge: "/favicon.ico",
      })
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bell className="w-4 h-4 text-primary" />
          নোটিফিকেশন সেটিংস
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm">দৈনিক রিমাইন্ডার</span>
          </div>
          <Button
            variant={reminderEnabled ? "default" : "outline"}
            size="sm"
            onClick={toggleReminder}
            disabled={notificationPermission !== "granted"}
          >
            {reminderEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
          </Button>
        </div>

        {notificationPermission !== "granted" && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">নোটিফিকেশন পেতে অনুমতি দিন</p>
            <Button
              variant="outline"
              size="sm"
              onClick={requestNotificationPermission}
              className="w-full bg-transparent"
            >
              নোটিফিকেশন চালু করুন
            </Button>
          </div>
        )}

        {notificationPermission === "granted" && (
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              onClick={sendTestNotification}
              className="w-full bg-transparent"
            >
              টেস্ট নোটিফিকেশন পাঠান
            </Button>
          </div>
        )}

        <p className="text-xs text-muted-foreground">প্রতিদিন সকাল ৯টা, দুপুর ২টা এবং সন্ধ্যা ৮টায় রিমাইন্ডার পাবেন যদি কার্যক্রম যোগ না করে থাকেন।</p>
      </CardContent>
    </Card>
  )
}
