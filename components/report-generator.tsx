"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar, Download, FileText, Printer } from "lucide-react"
import type { ActivityFormData } from "@/components/activity-modal"

interface ReportData {
  period: string
  totalDays: number
  completedDays: number
  completionRate: number
  activities: {
    prayer: {
      total: number
      average: number
      fajr: { total: number; percentage: number }
      dhuhr: { total: number; percentage: number }
      asr: { total: number; percentage: number }
      maghrib: { total: number; percentage: number }
      isha: { total: number; percentage: number }
    }
    mobileUsage: { totalHours: number; averageHours: number; completed: number; percentage: number }
    learning: { totalItems: number; completed: number; percentage: number }
    porasuna: { completed: number; percentage: number }
    travel: { completed: number; percentage: number }
    masturbation: { completed: number; percentage: number }
    donation: { completed: number; percentage: number }
    badDeeds: { total: number; average: number }
    cigarette: { completed: number; percentage: number }
    exercise: { completed: number; percentage: number }
    drugs: { completed: number; percentage: number }
    sleep: { totalHours: number; averageHours: number; completed: number; percentage: number }
    goodWork: { completed: number; percentage: number }
  }
  recommendations: string[]
}

interface ReportGeneratorProps {
  onClose?: () => void
}

export function ReportGenerator({ onClose }: ReportGeneratorProps) {
  const [reportPeriod, setReportPeriod] = useState("week")
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const generateReport = () => {
    setIsGenerating(true)

    setTimeout(() => {
      const data = calculateReportData(reportPeriod)
      setReportData(data)
      setIsGenerating(false)
    }, 1000)
  }

  const calculateReportData = (period: string): ReportData => {
    const today = new Date()
    let daysToAnalyze = 7

    switch (period) {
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

    let totalDays = 0
    let completedDays = 0
    const activityStats = {
      prayer: {
        total: 0,
        count: 0,
        fajr: { count: 0 },
        dhuhr: { count: 0 },
        asr: { count: 0 },
        maghrib: { count: 0 },
        isha: { count: 0 },
      },
      mobileUsage: { totalHours: 0, count: 0, completed: 0 },
      learning: { totalItems: 0, completed: 0 },
      porasuna: { completed: 0 },
      travel: { completed: 0 },
      masturbation: { completed: 0 },
      donation: { completed: 0 },
      badDeeds: { total: 0, count: 0 },
      cigarette: { completed: 0 },
      exercise: { completed: 0 },
      drugs: { completed: 0 },
      sleep: { totalHours: 0, count: 0 },
      goodWork: { completed: 0 },
    }

    for (let i = daysToAnalyze - 1; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateKey = date.toISOString().split("T")[0]
      const storedData = localStorage.getItem(`activities_${dateKey}`)

      totalDays++

      if (storedData) {
        const activityData: ActivityFormData = JSON.parse(storedData)
        let goodActivitiesCompleted = false

        if (activityData.prayer) {
          if (Array.isArray(activityData.prayer)) {
            // New multi-select prayer format
            const completedPrayers = activityData.prayer
            if (completedPrayers.length > 0) {
              activityStats.prayer.total += completedPrayers.length
              activityStats.prayer.count++
              goodActivitiesCompleted = true

              // Count individual prayer completions
              if (completedPrayers.includes("fajr")) activityStats.prayer.fajr.count++
              if (completedPrayers.includes("dhuhr")) activityStats.prayer.dhuhr.count++
              if (completedPrayers.includes("asr")) activityStats.prayer.asr.count++
              if (completedPrayers.includes("maghrib")) activityStats.prayer.maghrib.count++
              if (completedPrayers.includes("isha")) activityStats.prayer.isha.count++
            }
          } else if (typeof activityData.prayer === "object" && activityData.prayer) {
            // Old 5-time prayer format with rakat counts - convert to completion tracking
            const prayerData = activityData.prayer
            let dailyTotal = 0

            if (prayerData.fajr && prayerData.fajr !== "" && prayerData.fajr !== "0") {
              activityStats.prayer.fajr.count++
              dailyTotal++
            }
            if (prayerData.dhuhr && prayerData.dhuhr !== "" && prayerData.dhuhr !== "0") {
              activityStats.prayer.dhuhr.count++
              dailyTotal++
            }
            if (prayerData.asr && prayerData.asr !== "" && prayerData.asr !== "0") {
              activityStats.prayer.asr.count++
              dailyTotal++
            }
            if (prayerData.maghrib && prayerData.maghrib !== "" && prayerData.maghrib !== "0") {
              activityStats.prayer.maghrib.count++
              dailyTotal++
            }
            if (prayerData.isha && prayerData.isha !== "" && prayerData.isha !== "0") {
              activityStats.prayer.isha.count++
              dailyTotal++
            }

            if (dailyTotal > 0) {
              activityStats.prayer.total += dailyTotal
              activityStats.prayer.count++
              goodActivitiesCompleted = true
            }
          } else if (
            typeof activityData.prayer === "string" &&
            activityData.prayer !== "" &&
            activityData.prayer !== "0"
          ) {
            // Old single prayer format - for backward compatibility
            activityStats.prayer.total += 1
            activityStats.prayer.count++
            goodActivitiesCompleted = true
          }
        }

        if (activityData.mobileUsage && activityData.mobileUsage !== "") {
          const hours = Number.parseFloat(activityData.mobileUsage) || 0
          if (hours > 0) {
            activityStats.mobileUsage.totalHours += hours
            activityStats.mobileUsage.count++
            // Only count as good if reasonable usage (1-6 hours)
            if (hours >= 1 && hours <= 6) {
              activityStats.mobileUsage.completed++
              goodActivitiesCompleted = true
            }
          }
        }

        if (activityData.learning) {
          if (Array.isArray(activityData.learning) && activityData.learning.length > 0) {
            activityStats.learning.totalItems += activityData.learning.length
            activityStats.learning.completed++
            goodActivitiesCompleted = true
          } else if (typeof activityData.learning === "string" && activityData.learning !== "") {
            activityStats.learning.totalItems += 1
            activityStats.learning.completed++
            goodActivitiesCompleted = true
          }
        }

        if (activityData.porasuna === "হ্যাঁ") {
          activityStats.porasuna.completed++
          goodActivitiesCompleted = true
        }

        if (activityData.travel === "হ্যাঁ") {
          activityStats.travel.completed++
          goodActivitiesCompleted = true
        }

        if (activityData.masturbation === "হ্যাঁ") {
          activityStats.masturbation.completed++
        }

        if (activityData.donation && activityData.donation !== "") {
          const donationAmount = Number(activityData.donation) || 0
          if (donationAmount > 0) {
            activityStats.donation.completed++
            goodActivitiesCompleted = true
          }
        }

        if (activityData.badDeeds && activityData.badDeeds !== "") {
          const badDeedsCount = Number.parseInt(activityData.badDeeds) || 0
          activityStats.badDeeds.total += badDeedsCount
          if (badDeedsCount > 0) {
            activityStats.badDeeds.count++
          }
        }

        if (activityData.cigarette === "হ্যাঁ") {
          activityStats.cigarette.completed++
        }

        if (activityData.exercise === "হ্যাঁ") {
          activityStats.exercise.completed++
          goodActivitiesCompleted = true
        }

        if (activityData.drugs === "হ্যাঁ") {
          activityStats.drugs.completed++
        }

        if (activityData.sleep && activityData.sleep !== "") {
          const sleepHours = Number.parseFloat(activityData.sleep) || 0
          if (sleepHours > 0) {
            activityStats.sleep.totalHours += sleepHours
            activityStats.sleep.count++
            // Count as good if 6-9 hours of sleep
            if (sleepHours >= 6 && sleepHours <= 9) {
              goodActivitiesCompleted = true
            }
          }
        }

        if (activityData.goodWork && Number(activityData.goodWork) > 0) {
          activityStats.goodWork.completed++
          goodActivitiesCompleted = true
        }

        if (goodActivitiesCompleted) completedDays++
      }
    }

    const completionRate = totalDays > 0 ? Number(((completedDays / totalDays) * 100).toFixed(2)) : 0

    const recommendations = generateTimeSpecificRecommendations(period, totalDays, activityStats)

    return {
      period: getPeriodLabel(period),
      totalDays,
      completedDays,
      completionRate,
      activities: {
        prayer: {
          total: activityStats.prayer.total,
          average:
            activityStats.prayer.count > 0
              ? Number((activityStats.prayer.total / activityStats.prayer.count).toFixed(2))
              : 0,
          fajr: {
            total: activityStats.prayer.fajr.count,
            percentage: totalDays > 0 ? Number(((activityStats.prayer.fajr.count / totalDays) * 100).toFixed(2)) : 0,
          },
          dhuhr: {
            total: activityStats.prayer.dhuhr.count,
            percentage: totalDays > 0 ? Number(((activityStats.prayer.dhuhr.count / totalDays) * 100).toFixed(2)) : 0,
          },
          asr: {
            total: activityStats.prayer.asr.count,
            percentage: totalDays > 0 ? Number(((activityStats.prayer.asr.count / totalDays) * 100).toFixed(2)) : 0,
          },
          maghrib: {
            total: activityStats.prayer.maghrib.count,
            percentage: totalDays > 0 ? Number(((activityStats.prayer.maghrib.count / totalDays) * 100).toFixed(2)) : 0,
          },
          isha: {
            total: activityStats.prayer.isha.count,
            percentage: totalDays > 0 ? Number(((activityStats.prayer.isha.count / totalDays) * 100).toFixed(2)) : 0,
          },
        },
        mobileUsage: {
          totalHours: Number(activityStats.mobileUsage.totalHours.toFixed(2)),
          averageHours:
            activityStats.mobileUsage.count > 0
              ? Number((activityStats.mobileUsage.totalHours / activityStats.mobileUsage.count).toFixed(2))
              : 0,
          completed: activityStats.mobileUsage.completed,
          percentage: totalDays > 0 ? Number(((activityStats.mobileUsage.completed / totalDays) * 100).toFixed(2)) : 0,
        },
        learning: {
          totalItems: activityStats.learning.totalItems,
          completed: activityStats.learning.completed,
          percentage: totalDays > 0 ? Number(((activityStats.learning.completed / totalDays) * 100).toFixed(2)) : 0,
        },
        porasuna: {
          completed: activityStats.porasuna.completed,
          percentage: totalDays > 0 ? Number(((activityStats.porasuna.completed / totalDays) * 100).toFixed(2)) : 0,
        },
        travel: {
          completed: activityStats.travel.completed,
          percentage: totalDays > 0 ? Number(((activityStats.travel.completed / totalDays) * 100).toFixed(2)) : 0,
        },
        masturbation: {
          completed: activityStats.masturbation.completed,
          percentage: totalDays > 0 ? Number(((activityStats.masturbation.completed / totalDays) * 100).toFixed(2)) : 0,
        },
        donation: {
          completed: activityStats.donation.completed,
          percentage: totalDays > 0 ? Number(((activityStats.donation.completed / totalDays) * 100).toFixed(2)) : 0,
        },
        badDeeds: {
          total: activityStats.badDeeds.total,
          average:
            activityStats.badDeeds.count > 0
              ? Number((activityStats.badDeeds.total / activityStats.badDeeds.count).toFixed(2))
              : 0,
        },
        cigarette: {
          completed: activityStats.cigarette.completed,
          percentage: totalDays > 0 ? Number(((activityStats.cigarette.completed / totalDays) * 100).toFixed(2)) : 0,
        },
        exercise: {
          completed: activityStats.exercise.completed,
          percentage: totalDays > 0 ? Number(((activityStats.exercise.completed / totalDays) * 100).toFixed(2)) : 0,
        },
        drugs: {
          completed: activityStats.drugs.completed,
          percentage: totalDays > 0 ? Number(((activityStats.drugs.completed / totalDays) * 100).toFixed(2)) : 0,
        },
        sleep: {
          totalHours: Number(activityStats.sleep.totalHours.toFixed(2)),
          averageHours:
            activityStats.sleep.count > 0
              ? Number((activityStats.sleep.totalHours / activityStats.sleep.count).toFixed(2))
              : 0,
          completed: activityStats.sleep.count,
          percentage: totalDays > 0 ? Number(((activityStats.sleep.count / totalDays) * 100).toFixed(2)) : 0,
        },
        goodWork: {
          completed: activityStats.goodWork.completed,
          percentage: totalDays > 0 ? Number(((activityStats.goodWork.completed / totalDays) * 100).toFixed(2)) : 0,
        },
      },
      recommendations,
    }
  }

  const generateTimeSpecificRecommendations = (period: string, totalDays: number, activityStats: any): string[] => {
    const recommendations: string[] = []

    // Calculate percentages and averages
    const prayerAvg =
      activityStats.prayer.count > 0 ? Number((activityStats.prayer.total / activityStats.prayer.count).toFixed(2)) : 0
    const mobileAvg =
      activityStats.mobileUsage.count > 0
        ? Number((activityStats.mobileUsage.totalHours / activityStats.mobileUsage.count).toFixed(2))
        : 0
    const sleepAvg =
      activityStats.sleep.count > 0
        ? Number((activityStats.sleep.totalHours / activityStats.sleep.count).toFixed(2))
        : 0

    const masturbationPercentage =
      totalDays > 0 ? Number(((activityStats.masturbation.completed / totalDays) * 100).toFixed(2)) : 0
    const cigarettePercentage =
      totalDays > 0 ? Number(((activityStats.cigarette.completed / totalDays) * 100).toFixed(2)) : 0
    const drugsPercentage = totalDays > 0 ? Number(((activityStats.drugs.completed / totalDays) * 100).toFixed(2)) : 0
    const exercisePercentage =
      totalDays > 0 ? Number(((activityStats.exercise.completed / totalDays) * 100).toFixed(2)) : 0
    const learningPercentage =
      totalDays > 0 ? Number(((activityStats.learning.completed / totalDays) * 100).toFixed(2)) : 0
    const porasunaPercentage =
      totalDays > 0 ? Number(((activityStats.porasuna.completed / totalDays) * 100).toFixed(2)) : 0
    const donationPercentage =
      totalDays > 0 ? Number(((activityStats.donation.completed / totalDays) * 100).toFixed(2)) : 0
    const goodWorkPercentage =
      totalDays > 0 ? Number(((activityStats.goodWork.completed / totalDays) * 100).toFixed(2)) : 0
    const fajrPercentage = totalDays > 0 ? (activityStats.prayer.fajr.count / totalDays) * 100 : 0

    // Time period specific thresholds
    let prayerThreshold = { excellent: 90, good: 70, poor: 30 }
    let exerciseThreshold = { excellent: 80, good: 50, poor: 20 }
    let learningThreshold = { excellent: 80, good: 50, poor: 20 }
    let porasunaThreshold = { excellent: 80, good: 50, poor: 20 }

    if (period === "today") {
      prayerThreshold = { excellent: 100, good: 80, poor: 40 }
      exerciseThreshold = { excellent: 100, good: 100, poor: 0 }
      learningThreshold = { excellent: 100, good: 100, poor: 0 }
      porasunaThreshold = { excellent: 100, good: 100, poor: 0 }
    } else if (period === "year") {
      prayerThreshold = { excellent: 85, good: 60, poor: 25 }
      exerciseThreshold = { excellent: 70, good: 40, poor: 15 }
      learningThreshold = { excellent: 70, good: 40, poor: 15 }
      porasunaThreshold = { excellent: 70, good: 40, poor: 15 }
    }

    // Prayer recommendations based on time period
    if (prayerAvg === 0) {
      if (period === "today") {
        recommendations.push("⚠️ আজ কোনো নামাজ পড়া হয়নি - এখনও সময় আছে, বাকি নামাজগুলো পড়ুন।")
      } else {
        recommendations.push(
          `⚠️ ${getPeriodLabel(period)} নামাজ পড়া হয়নি - এটি অত্যন্ত গুরুত্বপূর্ণ। দৈনিক ৫ ওয়াক্ত নামাজ পড়ার অভ্যাস গড়ুন।`,
        )
      }
    } else if (prayerAvg < 5) {
      const avgPercentage = (prayerAvg / 5) * 100
      if (avgPercentage >= prayerThreshold.good) {
        recommendations.push(
          `ভালো! ${getPeriodLabel(period)} গড়ে ${prayerAvg.toFixed(1)} ওয়াক্ত নামাজ পড়েছেন। ৫ ওয়াক্ত পূর্ণ করার চেষ্টা করুন।`,
        )
      } else {
        recommendations.push(
          `নামাজের সংখ্যা বৃদ্ধি করার চেষ্টা করুন। ${getPeriodLabel(period)} গড়ে মাত্র ${prayerAvg.toFixed(1)} ওয়াক্ত নামাজ পড়েছেন।`,
        )
      }
    } else {
      recommendations.push(`চমৎকার! ${getPeriodLabel(period)} নিয়মিত ৫ ওয়াক্ত নামাজ পড়েছেন। এভাবেই চালিয়ে যান।`)
    }

    // Fajr specific recommendations
    if (fajrPercentage === 0) {
      recommendations.push(`ফজরের নামাজ ${getPeriodLabel(period)} একবারও পড়া হয়নি - এটি দিনের শুরুর জন্য অত্যন্ত গুরুত্বপূর্ণ।`)
    } else if (fajrPercentage < 50) {
      recommendations.push(
        `ফজরের নামাজ ${getPeriodLabel(period)} মাত্র ${fajrPercentage.toFixed(1)}% সময় পড়েছেন। আরো নিয়মিত পড়ার চেষ্টা করুন।`,
      )
    } else if (fajrPercentage >= 80) {
      recommendations.push(`চমৎকার! ফজরের নামাজ ${getPeriodLabel(period)} ${fajrPercentage.toFixed(1)}% সময় পড়েছেন।`)
    }

    // Harmful activities - time period specific warnings
    if (masturbationPercentage > 0) {
      if (period === "today") {
        recommendations.push("আত্মনিয়ন্ত্রণ অনুশীলন করুন। বাকি দিনটা ইতিবাচক কাজে মনোযোগ দিন।")
      } else if (masturbationPercentage >= 70) {
        recommendations.push(
          `🚨 ${getPeriodLabel(period)} ${masturbationPercentage.toFixed(1)}% সময় হস্তমৈথুন হয়েছে! এটি অতিরিক্ত ক্ষতিকর। অবিলম্বে আত্মনিয়ন্ত্রণ অনুশীলন করুন।`,
        )
      } else if (masturbationPercentage >= 40) {
        recommendations.push(
          `⚠️ ${getPeriodLabel(period)} ${masturbationPercentage.toFixed(1)}% সময় হস্তমৈথুন হয়েছে। নিয়ন্ত্রণ করার চেষ্টা করুন।`,
        )
      } else if (masturbationPercentage >= 20) {
        recommendations.push(
          `${getPeriodLabel(period)} ${masturbationPercentage.toFixed(1)}% সময় হস্তমৈথুন হয়েছে। কমানোর চেষ্টা করুন।`,
        )
      } else {
        recommendations.push(`${getPeriodLabel(period)} মাঝে মাঝে হস্তমৈথুন হয়েছে। আত্মনিয়ন্ত্রণ বজায় রাখার চেষ্টা করুন।`)
      }
    } else {
      if (period !== "today") {
        recommendations.push(`চমৎকার! ${getPeriodLabel(period)} আত্মনিয়ন্ত্রণ বজায় রেখেছেন।`)
      }
    }

    // Exercise recommendations
    if (exercisePercentage === 0) {
      if (period === "today") {
        recommendations.push("আজ ব্যায়াম করেননি - সন্ধ্যায় অন্তত ৩০ মিনিট হাঁটাহাঁটি করুন।")
      } else {
        recommendations.push(`${getPeriodLabel(period)} কোনো ব্যায়াম করেননি। নিয়মিত ব্যায়ামের অভ্যাস গড়ুন।`)
      }
    } else if (exercisePercentage < exerciseThreshold.poor) {
      recommendations.push(
        `${getPeriodLabel(period)} মাত্র ${exercisePercentage.toFixed(1)}% সময় ব্যায়াম করেছেন। আরো নিয়মিত করার চেষ্টা করুন।`,
      )
    } else if (exercisePercentage >= exerciseThreshold.excellent) {
      recommendations.push(`অসাধারণ! ${getPeriodLabel(period)} ${exercisePercentage.toFixed(1)}% সময় ব্যায়াম করেছেন।`)
    } else if (exercisePercentage >= exerciseThreshold.good) {
      recommendations.push(`ভালো! ${getPeriodLabel(period)} ${exercisePercentage.toFixed(1)}% সময় ব্যায়াম করেছেন।`)
    }

    // Learning recommendations
    if (learningPercentage === 0) {
      if (period === "today") {
        recommendations.push("আজ নতুন কিছু শেখেননি - রাতে অন্তত ৩০ মিনিট পড়াশোনা করুন।")
      } else {
        recommendations.push(`${getPeriodLabel(period)} নতুন শিক্ষার রেকর্ড নেই। প্রতিদিন নতুন কিছু শেখার চেষ্টা করুন।`)
      }
    } else if (learningPercentage >= learningThreshold.excellent) {
      recommendations.push(`চমৎকার! ${getPeriodLabel(period)} ${learningPercentage.toFixed(1)}% সময় নতুন কিছু শিখেছেন।`)
    } else if (learningPercentage >= learningThreshold.good) {
      recommendations.push(`ভালো! ${getPeriodLabel(period)} ${learningPercentage.toFixed(1)}% সময় নতুন কিছু শিখেছেন।`)
    }

    if (porasunaPercentage === 0) {
      if (period === "today") {
        recommendations.push("আজ পড়াশুনা করেননি - রাতে অন্তত ১ ঘন্টা পড়াশুনা করুন।")
      } else {
        recommendations.push(`${getPeriodLabel(period)} পড়াশুনার রেকর্ড নেই। নিয়মিত পড়াশুনার অভ্যাস গড়ুন।`)
      }
    } else if (porasunaPercentage >= porasunaThreshold.excellent) {
      recommendations.push(`অসাধারণ! ${getPeriodLabel(period)} ${porasunaPercentage.toFixed(1)}% সময় পড়াশুনা করেছেন।`)
    } else if (porasunaPercentage >= porasunaThreshold.good) {
      recommendations.push(`ভালো! ${getPeriodLabel(period)} ${porasunaPercentage.toFixed(1)}% সময় পড়াশুনা করেছেন।`)
    } else if (porasunaPercentage < porasunaThreshold.poor) {
      recommendations.push(
        `${getPeriodLabel(period)} মাত্র ${porasunaPercentage.toFixed(1)}% সময় পড়াশুনা করেছেন। আরো নিয়মিত করার চেষ্টা করুন।`,
      )
    }

    // Mobile usage - time period specific
    if (mobileAvg > 6) {
      if (period === "today") {
        recommendations.push(
          `আজ ${mobileAvg.toFixed(1)} ঘন্টা মোবাইল ব্যবহার করেছেন - এটি অতিরিক্ত। বাকি দিন কম ব্যবহার করুন।`
        )
      } else {
        recommendations.push(
          `${getPeriodLabel(period)} গড়ে ${mobileAvg.toFixed(1)} ঘন্টা মোবাইল ব্যবহার করেছেন - এটি অতিরিক্ত।`
        )
      }
    } else if (mobileAvg > 4 && mobileAvg <= 6) {
      recommendations.push(
        `${getPeriodLabel(period)} গড়ে ${mobileAvg.toFixed(1)} ঘন্টা মোবাইল ব্যবহার - মাঝারি। উৎপাদনশীল কাজে বেশি সময় দিন।`
      )
    } else if (mobileAvg > 0) {
      recommendations.push(
        `ভালো! ${getPeriodLabel(period)} গড়ে ${mobileAvg.toFixed(1)} ঘন্টা মোবাইল ব্যবহার - নিয়ন্ত্রিত।`
      )
    }
    

    // Sleep recommendations
    if (sleepAvg === 0) {
      recommendations.push(`${getPeriodLabel(period)} ঘুমের তথ্য রেকর্ড করা হয়নি। নিয়মিত ৭-৮ ঘন্টা ঘুমানোর অভ্যাস গড়ুন।`)
    } else if (sleepAvg < 6) {
      recommendations.push(
        `⚠️ ${getPeriodLabel(period)} গড়ে ${sleepAvg.toFixed(1)} ঘন্টা ঘুমিয়েছেন - এটি অপর্যাপ্ত। কমপক্ষে ৬-৮ ঘন্টা ঘুমান।`,
      )
    } else if (sleepAvg > 9) {
      recommendations.push(
        `${getPeriodLabel(period)} গড়ে ${sleepAvg.toFixed(1)} ঘন্টা ঘুমিয়েছেন - এটি অতিরিক্ত। ৭-৮ ঘন্টাই যথেষ্ট।`,
      )
    } else {
      recommendations.push(`চমৎকার! ${getPeriodLabel(period)} গড়ে ${sleepAvg.toFixed(1)} ঘন্টা ঘুমিয়েছেন - আদর্শ।`)
    }

    // Cigarette and drugs - zero tolerance
    if (cigarettePercentage > 0) {
      if (period === "today") {
        recommendations.push("🚨 আজ সিগারেট খেয়েছেন - এটি অত্যন্ত ক্ষতিকর। আর খাবেন না।")
      } else if (cigarettePercentage >= 50) {
        recommendations.push(
          `🚨 ${getPeriodLabel(period)} ${cigarettePercentage.toFixed(1)}% সময় সিগারেট খেয়েছেন! অবিলম্বে ছাড়ার চেষ্টা করুন।`,
        )
      } else {
        recommendations.push(
          `⚠️ ${getPeriodLabel(period)} ${cigarettePercentage.toFixed(1)}% সময় সিগারেট খেয়েছেন। সম্পূর্ণ বন্ধ করুন।`,
        )
      }
    }

    if (drugsPercentage > 0) {
      recommendations.push(`🚨 ${getPeriodLabel(period)} মাদক সেবন করেছেন - এটি জীবনের জন্য বিপজ্জনক! অবিলম্বে সাহায্য নিন।`)
    }

    // Positive activities encouragement
    if (donationPercentage === 0) {
      if (period === "today") {
        recommendations.push("আজ দান করেননি - সামর্থ্য অনুযায়ী কিছু দান করুন।")
      } else {
        recommendations.push(`${getPeriodLabel(period)} দানের রেকর্ড নেই। নিয়মিত দানের অভ্যাস গড়ুন।`)
      }
    } else if (donationPercentage >= 70) {
      recommendations.push(`অসাধারণ! ${getPeriodLabel(period)} ${donationPercentage.toFixed(1)}% সময় দান করেছেন।`)
    }

    if (goodWorkPercentage === 0) {
      if (period === "today") {
        recommendations.push("আজ ভালো কাজের রেকর্ড নেই - রাতে কিছু ভালো কাজ করুন।")
      } else {
        recommendations.push(`${getPeriodLabel(period)} ভালো কাজের রেকর্ড নেই। প্রতিদিন ভালো কাজ করার চেষ্টা করুন।`)
      }
    } else if (goodWorkPercentage >= 70) {
      recommendations.push(`চমৎকার! ${getPeriodLabel(period)} ${goodWorkPercentage.toFixed(1)}% সময় ভালো কাজ করেছেন।`)
    }

    return recommendations
  }

  const getPeriodLabel = (period: string) => {
    switch (period) {
      case "today":
        return "আজ"
      case "week":
        return "এই সপ্তাহে"
      case "month":
        return "এই মাসে"
      case "year":
        return "এই বছরে"
      default:
        return "এই সপ্তাহে"
    }
  }

  const downloadReport = () => {
    if (!reportData) return

    const reportContent = `
দৈনিক কার্যক্রম ট্র্যাকার - রিপোর্ট
=====================================

সময়কাল: ${reportData.period}
তারিখ: ${new Date().toLocaleDateString("bn-BD")}

সারসংক্ষেপ:
-----------
মোট দিন: ${reportData.totalDays}
সম্পন্ন দিন: ${reportData.completedDays}
সম্পূর্ণতার হার: ${reportData.completionRate}%

কার্যক্রমের বিস্তারিত:
--------------------
নামাজ: 
  - মোট ${reportData.activities.prayer.total} ওয়াক্ত সম্পন্ন (গড়: ${reportData.activities.prayer.average.toFixed(1)} ওয়াক্ত/দিন)
  - ফজর: ${reportData.activities.prayer.fajr.total} দিন (${reportData.activities.prayer.fajr.percentage}%)
  - যুহর: ${reportData.activities.prayer.dhuhr.total} দিন (${reportData.activities.prayer.dhuhr.percentage}%)
  - আসর: ${reportData.activities.prayer.asr.total} দিন (${reportData.activities.prayer.asr.percentage}%)
  - মাগরিব: ${reportData.activities.prayer.maghrib.total} দিন (${reportData.activities.prayer.maghrib.percentage}%)
  - এশা: ${reportData.activities.prayer.isha.total} দিন (${reportData.activities.prayer.isha.percentage}%)

মোবাইল ব্যবহার: 
  - মোট ${reportData.activities.mobileUsage.totalHours.toFixed(1)} ঘন্টা (গড়: ${reportData.activities.mobileUsage.averageHours.toFixed(1)} ঘন্টা/দিন)
  - ${reportData.activities.mobileUsage.completed} দিন ট্র্যাক করা হয়েছে (${reportData.activities.mobileUsage.percentage}%)

নতুন শিক্ষা: 
  - মোট ${reportData.activities.learning.totalItems} টি বিষয় শেখা হয়েছে
  - ${reportData.activities.learning.completed} দিন শিক্ষা হয়েছে (${reportData.activities.learning.percentage}%)

পড়াশুনা: ${reportData.activities.porasuna.completed} দিন (${reportData.activities.porasuna.percentage}%)
ভ্রমণ: ${reportData.activities.travel.completed} দিন (${reportData.activities.travel.percentage}%)
দান: ${reportData.activities.donation.completed} দিন (${reportData.activities.donation.percentage}%)
খারাপ কাজ: মোট ${reportData.activities.badDeeds.total} বার (গড়: ${reportData.activities.badDeeds.average.toFixed(1)} বার/দিন)

সিগারেট সেবন: ${reportData.activities.cigarette.completed} দিন (${reportData.activities.cigarette.percentage}%)
ব্যায়াম: ${reportData.activities.exercise.completed} দিন (${reportData.activities.exercise.percentage}%)
মাদক সেবন: ${reportData.activities.drugs.completed} দিন (${reportData.activities.drugs.percentage}%)
হস্তমৈথুন: ${reportData.activities.masturbation.completed} দিন (${reportData.activities.masturbation.percentage}%)
ঘুম: ${reportData.activities.sleep.totalHours.toFixed(1)} ঘন্টা (গড়: ${reportData.activities.sleep.averageHours.toFixed(1)} ঘন্টা/দিন)
ভালো কাজ: ${reportData.activities.goodWork.completed} দিন (${reportData.activities.goodWork.percentage}%)

সুপারিশসমূহ:
-----------
${reportData.recommendations.map((rec, index) => `${index + 1}. ${rec}`).join("\n")}

রিপোর্ট তৈরি: ${new Date().toLocaleString("bn-BD")}
    `

    const blob = new Blob([reportContent], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `activity-report-${reportData.period}-${new Date().toISOString().split("T")[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const printReport = () => {
    if (!reportData) return

    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    printWindow.document.write(`
      <html>
        <head>
          <title>দৈনিক কার্যক্রম রিপোর্ট</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
            h1, h2 { color: #15803d; }
            .stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin: 20px 0; }
            .stat-item { padding: 10px; border: 1px solid #e5e7eb; border-radius: 5px; }
            .recommendations { background: #f0fdf4; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .negative { color: #dc2626; font-weight: bold; }
            .prayer-breakdown { font-size: 0.9em; color: #666; margin-top: 5px; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          <h1>দৈনিক কার্যক্রম ট্র্যাকার - রিপোর্ট</h1>
          <p><strong>সময়কাল:</strong> ${reportData.period}</p>
          <p><strong>তারিখ:</strong> ${new Date().toLocaleDateString("bn-BD")}</p>
          
          <h2>সারসংক্ষেপ</h2>
          <div className="stats">
            <div className="stat-item"><strong>মোট দিন:</strong> ${reportData.totalDays}</div>
            <div className="stat-item"><strong>সম্পন্ন দিন:</strong> ${reportData.completedDays}</div>
            <div className="stat-item"><strong>সম্পূর্ণতার হার:</strong> ${reportData.completionRate}%</div>
          </div>

          <h2>কার্যক্রমের বিস্তারিত</h2>
          <div className="stats">
            <div className="stat-item">
              <strong>নামাজ:</strong> 
              ${
                reportData.activities.prayer.average === 0
                  ? '<span class="negative">❌ ০ ওয়াক্ত (নেগেটিভ)</span>'
                  : `মোট ${reportData.activities.prayer.total} ওয়াক্ত সম্পন্ন`
              }
              <br><small>গড়: ${reportData.activities.prayer.average.toFixed(1)} ওয়াক্ত/দিন</small>
              <div className="prayer-breakdown">
                <div>ফজর: ${reportData.activities.prayer.fajr.total} দিন (${reportData.activities.prayer.fajr.percentage}%)</div>
                <div>যুহর: ${reportData.activities.prayer.dhuhr.total} দিন (${reportData.activities.prayer.dhuhr.percentage}%)</div>
                <div>আসর: ${reportData.activities.prayer.asr.total} দিন (${reportData.activities.prayer.asr.percentage}%)</div>
                <div>মাগরিব: ${reportData.activities.prayer.maghrib.total} দিন (${reportData.activities.prayer.maghrib.percentage}%)</div>
                <div>এশা: ${reportData.activities.prayer.isha.total} দিন (${reportData.activities.prayer.isha.percentage}%)</div>
              </div>
            </div>
            <div className="stat-item">
              <strong>মোবাইল ব্যবহার:</strong> ${reportData.activities.mobileUsage.totalHours.toFixed(1)} ঘন্টা
              <br><small>গড়: ${reportData.activities.mobileUsage.averageHours.toFixed(1)} ঘন্টা/দিন (${reportData.activities.mobileUsage.percentage}%)</small>
            </div>
            <div className="stat-item">
              <strong>নতুন শিক্ষা:</strong> ${reportData.activities.learning.totalItems} টি বিষয়
              <br><small>${reportData.activities.learning.completed} দিন (${reportData.activities.learning.percentage}%)
              </small>
            </div>
            <div className="stat-item">
              <strong>পড়াশুনা:</strong> ${reportData.activities.porasuna.completed} দিন (${reportData.activities.porasuna.percentage}%)
            </div>
            <div className="stat-item"><strong>ভ্রমণ:</strong> ${reportData.activities.travel.completed} দিন (${reportData.activities.travel.percentage}%)</div>
            <div className="stat-item"><strong>দান:</strong> ${reportData.activities.donation.completed} দিন (${reportData.activities.donation.percentage}%)</div>
            <div className="stat-item"><strong>খারাপ কাজ:</strong> মোট ${reportData.activities.badDeeds.total} বার (গড়: ${reportData.activities.badDeeds.average.toFixed(1)} বার/দিন)</div>
            <div className="stat-item"><strong>সিগারেট সেবন:</strong> ${reportData.activities.cigarette.completed} দিন (${reportData.activities.cigarette.percentage}%)</div>
            <div className="stat-item"><strong>ব্যায়াম:</strong> ${reportData.activities.exercise.completed} দিন (${reportData.activities.exercise.percentage}%)</div>
            <div className="stat-item"><strong>মাদক সেবন:</strong> ${reportData.activities.drugs.completed} দিন (${reportData.activities.drugs.percentage}%)</div>
            <div className="stat-item">
              <strong>হস্তমৈথুন:</strong> ${reportData.activities.masturbation.completed} দিন (${reportData.activities.masturbation.percentage}%)</div>
            <div className="stat-item">
              <strong>ঘুম:</strong> ${reportData.activities.sleep.totalHours.toFixed(1)} ঘন্টা (গড়: ${reportData.activities.sleep.averageHours.toFixed(1)} ঘন্টা/দিন)</div>
            <div className="stat-item">
              <strong>ভালো কাজ:</strong> ${reportData.activities.goodWork.completed} দিন (${reportData.activities.goodWork.percentage}%)</div>
          </div>

          <h2>সুপারিশসমূহ</h2>
          <div className="recommendations">
            <ol>
              ${reportData.recommendations.map((rec) => `<li>${rec}</li>`).join("")}
            </ol>
          </div>

          <p><small>রিপোর্ট তৈরি: ${new Date().toLocaleString("bn-BD")}</small></p>
        </body>
      </html>
    `)

    printWindow.document.close()
    printWindow.print()
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            রিপোর্ট তৈরি করুন
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">সময়কাল নির্বাচন করুন</label>
              <Select value={reportPeriod} onValueChange={setReportPeriod}>
                <SelectTrigger className="cursor-pointer">
                  <SelectValue placeholder="সময়কাল বেছে নিন" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today" className="cursor-pointer">
                    আজ
                  </SelectItem>
                  <SelectItem value="week" className="cursor-pointer">
                    এই সপ্তাহ
                  </SelectItem>
                  <SelectItem value="month" className="cursor-pointer">
                    এই মাস
                  </SelectItem>
                  <SelectItem value="year" className="cursor-pointer">
                    এই বছর
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={generateReport} disabled={isGenerating} className="cursor-pointer">
              <Calendar className="w-4 h-4 mr-2" />
              {isGenerating ? "তৈরি করা হচ্ছে..." : "রিপোর্ট তৈরি করুন"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {reportData && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>রিপোর্ট সারসংক্ষেপ - {reportData.period}</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={printReport} className="cursor-pointer bg-transparent">
                    <Printer className="w-4 h-4 mr-2" />
                    প্রিন্ট
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={downloadReport}
                    className="cursor-pointer bg-transparent"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    TXT ডাউনলোড
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (!reportData) return
                      const blob = new Blob([JSON.stringify(reportData, null, 2)], {
                        type: "application/json;charset=utf-8",
                      })
                      const url = URL.createObjectURL(blob)
                      const a = document.createElement("a")
                      a.href = url
                      a.download = `activity-report-${reportData.period}-${new Date()
                        .toISOString()
                        .split("T")[0]}.json`
                      document.body.appendChild(a)
                      a.click()
                      document.body.removeChild(a)
                      URL.revokeObjectURL(url)
                    }}
                    className="cursor-pointer bg-transparent"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    JSON
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">{reportData.totalDays}</div>
                  <div className="text-sm text-muted-foreground">মোট দিন</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">{reportData.completedDays}</div>
                  <div className="text-sm text-muted-foreground">সম্পন্ন দিন</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">{reportData.completionRate}%</div>
                  <div className="text-sm text-muted-foreground">সম্পূর্ণতার হার</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>কার্যক্রমের বিস্তারিত</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="space-y-2 p-3 bg-muted rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">নামাজ</span>
                      <div className="text-right">
                        <div className="font-bold text-primary">
                          {reportData.activities.prayer.average === 0 ? (
                            <span className="text-destructive">❌ ০ ওয়াক্ত</span>
                          ) : (
                            `${reportData.activities.prayer.total} ওয়াক্ত সম্পন্ন`
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          গড়: {reportData.activities.prayer.average.toFixed(1)} ওয়াক্ত/দিন
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex justify-between">
                        <span>ফজর:</span>
                        <span>
                          {reportData.activities.prayer.fajr.total} দিন ({reportData.activities.prayer.fajr.percentage}
                          %)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>যুহর:</span>
                        <span>
                          {reportData.activities.prayer.dhuhr.total} দিন (
                          {reportData.activities.prayer.dhuhr.percentage}%)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>আসর:</span>
                        <span>
                          {reportData.activities.prayer.asr.total} দিন ({reportData.activities.prayer.asr.percentage}%)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>মাগরিব:</span>
                        <span>
                          {reportData.activities.prayer.maghrib.total} দিন (
                          {reportData.activities.prayer.maghrib.percentage}%)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>এশা:</span>
                        <span>
                          {reportData.activities.prayer.isha.total} দিন ({reportData.activities.prayer.isha.percentage}
                          %)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">মোবাইল ব্যবহার</span>
                    <div className="text-right">
                      <div className="font-bold text-primary">
                        {reportData.activities.mobileUsage.totalHours.toFixed(1)} ঘন্টা
                      </div>
                      <div className="text-xs text-muted-foreground">
                        গড়: {reportData.activities.mobileUsage.averageHours.toFixed(1)} ঘন্টা/দিন
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {reportData.activities.mobileUsage.percentage}% দিন ট্র্যাক করা হয়েছে
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">নতুন শিক্ষা</span>
                    <div className="text-right">
                      <div className="font-bold text-primary">{reportData.activities.learning.totalItems} টি বিষয়</div>
                      <div className="text-xs text-muted-foreground">
                        {reportData.activities.learning.completed} দিন ({reportData.activities.learning.percentage}%)
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">পড়াশুনা</span>
                    <div className="text-right">
                      <Badge variant="default">{reportData.activities.porasuna.completed} দিন</Badge>
                      <div className="text-xs text-muted-foreground">{reportData.activities.porasuna.percentage}%</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">সিগারেট সেবন</span>
                    <div className="text-right">
                      <Badge variant="outline">{reportData.activities.cigarette.completed} দিন</Badge>
                      <div className="text-xs text-muted-foreground">{reportData.activities.cigarette.percentage}%</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">ব্যায়াম</span>
                    <div className="text-right">
                      <Badge variant="default">{reportData.activities.exercise.completed} দিন</Badge>
                      <div className="text-xs text-muted-foreground">{reportData.activities.exercise.percentage}%</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">মাদক সেবন</span>
                    <div className="text-right">
                      <Badge variant="outline">{reportData.activities.drugs.completed} দিন</Badge>
                      <div className="text-xs text-muted-foreground">{reportData.activities.drugs.percentage}%</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">হস্তমৈথুন</span>
                    <div className="text-right">
                      <Badge variant="outline">{reportData.activities.masturbation.completed} দিন</Badge>
                      <div className="text-xs text-muted-foreground">
                        {reportData.activities.masturbation.percentage}%
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">ঘুম</span>
                    <div className="text-right">
                      <Badge variant="outline">{reportData.activities.sleep.totalHours.toFixed(1)} ঘন্টা</Badge>
                      <div className="text-xs text-muted-foreground">
                        গড়: {reportData.activities.sleep.averageHours.toFixed(1)} ঘন্টা/দিন
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">ভালো কাজ</span>
                    <div className="text-right">
                      <Badge variant="default">{reportData.activities.goodWork.completed} দিন</Badge>
                      <div className="text-xs text-muted-foreground">{reportData.activities.goodWork.percentage}%</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">ভ্রমণ</span>
                    <div className="text-right">
                      <Badge variant="outline">{reportData.activities.travel.completed} দিন</Badge>
                      <div className="text-xs text-muted-foreground">{reportData.activities.travel.percentage}%</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">দান</span>
                    <div className="text-right">
                      <Badge variant="default">{reportData.activities.donation.completed} দিন</Badge>
                      <div className="text-xs text-muted-foreground">{reportData.activities.donation.percentage}%</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">খারাপ কাজ</span>
                    <div className="text-right">
                      <div className="font-bold text-destructive">{reportData.activities.badDeeds.total} বার</div>
                      <div className="text-xs text-muted-foreground">
                        গড়: {reportData.activities.badDeeds.average.toFixed(1)} বার/দিন
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>সুপারিশসমূহ</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {reportData.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-accent/10 rounded-lg">
                    <Badge variant="outline" className="mt-0.5">
                      {index + 1}
                    </Badge>
                    <p className="text-sm leading-relaxed">{recommendation}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
