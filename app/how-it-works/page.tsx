"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Calculator,
  Calendar,
  BarChart3,
  Settings,
  Database,
  Shield,
} from "lucide-react"
import Link from "next/link"

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-2 sm:p-4">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="flex items-center gap-4 mb-4">
          <Link href="/dashboard">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              ড্যাশবোর্ডে ফিরুন
            </Button>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">ওয়েবসাইট কীভাবে কাজ করে</h1>
        </div>

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <p className="text-blue-800 text-sm sm:text-base">
              এই পেজে আপনি শিখবেন: ডেটা কীভাবে সংরক্ষণ হয়, স্কোর/শতাংশ কীভাবে গণনা হয়, নোটিফিকেশন,
              ইমপোর্ট/এক্সপোর্ট ও রিপোর্ট ব্যবস্থার সম্পূর্ণ গাইড।
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              সংক্ষিপ্ত বিবরণ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-700">
              এই ওয়েবসাইট আপনার দৈনন্দিন কার্যক্রম ট্র্যাক করে এবং আপনার জীবনযাত্রার মান উন্নত করতে সাহায্য করে। আপনি প্রতিদিন বিভিন্ন
              কার্যক্রমের তথ্য দিয়ে আপনার অগ্রগতি দেখতে পারেন।
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="font-semibold text-green-800">১১টি কার্যক্রম</p>
                <p className="text-sm text-green-600">ট্র্যাক করা হয়</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <Calendar className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <p className="font-semibold text-blue-800">দৈনিক রিপোর্ট</p>
                <p className="text-sm text-blue-600">স্বয়ংক্রিয় তৈরি</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <Database className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <p className="font-semibold text-purple-800">লোকাল স্টোরেজ</p>
                <p className="text-sm text-purple-600">নিরাপদ ডেটা</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              ট্র্যাক করা কার্যক্রমসমূহ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  ইতিবাচক কার্যক্রম
                </h4>
                <div className="space-y-2">
                  <Badge variant="outline" className="w-full justify-start">
                    নামাজ (৫ ওয়াক্ত)
                  </Badge>
                  <Badge variant="outline" className="w-full justify-start">
                    নতুন শিক্ষা
                  </Badge>
                  <Badge variant="outline" className="w-full justify-start">
                    ব্যায়াম/জিম
                  </Badge>
                  <Badge variant="outline" className="w-full justify-start">
                    ভ্রমণ
                  </Badge>
                  <Badge variant="outline" className="w-full justify-start">
                    দান
                  </Badge>
                  <Badge variant="outline" className="w-full justify-start">
                    ঘুম (৬-৮ ঘন্টা)
                  </Badge>
                  <Badge variant="outline" className="w-full justify-start">
                    ভালো কাজ (সংখ্যা)
                  </Badge>
                  <Badge variant="outline" className="w-full justify-start">
                    মোবাইল ব্যবহার (১-৬ ঘন্টা)
                  </Badge>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
                  <XCircle className="h-4 w-4" />
                  নেতিবাচক কার্যক্রম
                </h4>
                <div className="space-y-2">
                  <Badge variant="destructive" className="w-full justify-start">
                    হস্তমৈথুন
                  </Badge>
                  <Badge variant="destructive" className="w-full justify-start">
                    সিগারেট সেবন
                  </Badge>
                  <Badge variant="destructive" className="w-full justify-start">
                    মাদক সেবন
                  </Badge>
                  <Badge variant="destructive" className="w-full justify-start">
                    খারাপ কাজ
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scoring & Calculation System */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-orange-600" />
              স্কোরিং ও ক্যালকুলেশন সিস্টেম
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">ইতিবাচক স্কোর:</h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• প্রতিটি ভালো কাজ সম্পন্ন করলে স্কোর বৃদ্ধি পায়</li>
                <li>• নামাজ: ৫টি ওয়াক্ত = ১০০% (প্রতি ওয়াক্ত ২০%)</li>
                <li>• ঘুম: ৬-৮ ঘন্টা = ১০০%</li>
                <li>• মোবাইল: ১-৬ ঘন্টা = ১০০%</li>
                <li>• ভালো কাজ: সংখ্যা ভিত্তিক (পাই চার্টে ১০ দ্বারা স্কেল করা)</li>
                <li>• দান: প্রগ্রেসিভ স্কিম; পাই চার্টে স্কেলড ভ্যালু (র-অ্যামাউন্ট ÷ ১০০)</li>
                <li>• অন্যান্য: হ্যাঁ/না ভিত্তিক কমপ্লিশন</li>
              </ul>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <h4 className="font-semibold text-red-800 mb-2">নেতিবাচক স্কোর:</h4>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• হস্তমৈথুন = ১০% কাটা</li>
                <li>• সিগারেট = ১০% কাটা</li>
                <li>• মাদক = ১০% কাটা</li>
                <li>• খারাপ কাজ = ১০% কাটা</li>
              </ul>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg space-y-2">
              <h4 className="font-semibold text-blue-800 mb-2">দান ক্যালকুলেশন (সংক্ষেপ):</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• ১-১০৳: প্রতি টাকায় ১.৫% (সর্বোচ্চ ১৫%)</li>
                <li>• ১১-৫৳: ১৫% + প্রতি টাকায় ০.৫%</li>
                <li>• ৫১-১০০৳: ৩৫% + প্রতি টাকায় ০.৩%</li>
                <li>• ১০১-৫০০৳: ৫০% + প্রতি টাকায় ০.১%</li>
                <li>• ৫০১-১০০০৳: ৯০% + প্রতি টাকায় ০.০২%</li>
                <li>• ১০০০৳+: সর্বোচ্চ ক্যাপ ১২০%</li>
              </ul>
              <p className="text-xs text-blue-700">পাই চার্টে দান ছোট রাখতে র-অ্যামাউন্ট ১০০ দিয়ে ভাগ করে দেখানো হয়; টুলটিপে আসল অ্যামাউন্ট প্রদর্শিত।</p>
            </div>
          </CardContent>
        </Card>

        {/* Import / Export Guide */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-purple-600" />
              ডেটা ইমপোর্ট/এক্সপোর্ট
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-gray-700">
            <p>ডেটা ম্যানেজমেন্ট পেজের "উন্নত ডেটা অপশন" থেকে JSON ফাইলে এক্সপোর্ট/ইমপোর্ট করতে পারবেন।</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>এক্সপোর্ট: আজ/সপ্তাহ/মাস/বছর/সব/কাস্টম তারিখ—JSON ডাউনলোড</li>
              <li>ইমপোর্ট: আগের JSON আপলোড করলে তারিখ অনুযায়ী লোকাল স্টোরেজে ডেটা যুক্ত হবে</li>
              <li>রিপোর্ট পেজ: TXT/JSON ডাউনলোড, প্রিন্ট → PDF</li>
            </ul>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-amber-600" />
              নোটিফিকেশন ও রিমাইন্ডার
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-gray-700">
            <p>ড্যাশবোর্ডের নোটিফিকেশন সেটিংস থেকে অনুমতি দিন ও রিমাইন্ডার চালু করুন।</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>রিমাইন্ডার টাইম: সকাল ৯টা, দুপুর ২টা, সন্ধ্যা ৮টা (৫ মিনিট উইন্ডো)</li>
              <li>প্রতিদিন একবার নোটিফিকেশন—ডুপ্লিকেট এড়াতে সেফগার্ড রয়েছে</li>
              <li>টেস্ট নোটিফিকেশন বাটন দিয়ে যাচাই করতে পারবেন</li>
            </ul>
          </CardContent>
        </Card>

        {/* Features */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-purple-600" />
              ওয়েবসাইটের বৈশিষ্ট্য
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3">📊 অ্যানালিটিক্স পেজ</h4>
                <ul className="text-sm space-y-1 text-gray-600">
                  <li>• সাপ্তাহিক/মাসিক/বার্ষিক/আজকের ডেটা</li>
                  <li>• প্রতিটি কার্যক্রমের আলাদা চার্ট</li>
                  <li>• চার্ট দেখানো/লুকানোর সেটিংস</li>
                  <li>• মোবাইল রেসপন্সিভ ডিজাইন</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-3">📋 রিপোর্ট পেজ</h4>
                <ul className="text-sm space-y-1 text-gray-600">
                  <li>• প্রতিটি কার্যক্রমের বিস্তারিত রিপোর্ট</li>
                  <li>• গড় শতাংশ ও দিনের সংখ্যা</li>
                  <li>• বাংলা সুপারিশ ও পরামর্শ</li>
                  <li>• সেরা ও দুর্বল দিনের তথ্য</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-3">🗂️ ডেটা ম্যানেজমেন্ট</h4>
                <ul className="text-sm space-y-1 text-gray-600">
                  <li>• সব ডেটা দেখা/এডিট/ডিলিট</li>
                  <li>• তারিখ অনুযায়ী ফিল্টার</li>
                  <li>• সার্চ ও সর্ট অপশন</li>
                  <li>• ব্যাকআপ ও রিস্টোর</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-3">🏠 ড্যাশবোর্ড</h4>
                <ul className="text-sm space-y-1 text-gray-600">
                  <li>• আজকের কার্যক্রম এন্ট্রি</li>
                  <li>• দ্রুত নেভিগেশন</li>
                  <li>• রিয়েল-টাইম আপডেট</li>
                  <li>• মোবাইল ফ্রেন্ডলি ইন্টারফেস</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-600" />
              ডেটা নিরাপত্তা ও গোপনীয়তা
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
              <h4 className="font-semibold text-green-800 mb-2">✅ সম্পূর্ণ গোপনীয়তা</h4>
              <p className="text-sm text-green-700">
                আপনার সব তথ্য কেবলমাত্র আপনার ব্রাউজারেই (লোকালভাবে) সংরক্ষিত থাকে। কোনো সার্ভারে ডেটা পাঠানো হয় না।
              </p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-500">
              <h4 className="font-semibold text-yellow-800 mb-2">⚠️ গুরুত্বপূর্ণ সতর্কতা</h4>
              <p className="text-sm text-yellow-700">
                ব্রাউজারের ডেটা/ক্যাশ ক্লিয়ার করলে বা অন্য ব্রাউজার ব্যবহার করলে সব তথ্য মুছে যাবে। নিয়মিত ব্যাকআপ নিতে ভুলবেন না।
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <Card>
          <CardContent className="p-6 text-center">
            <h3 className="font-semibold mb-4">এখনই শুরু করুন!</h3>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/dashboard">
                <Button className="w-full sm:w-auto">ড্যাশবোর্ডে যান</Button>
              </Link>
              <Link href="/analytics">
                <Button variant="outline" className="w-full sm:w-auto bg-transparent">
                  অ্যানালিটিক্স দেখুন
                </Button>
              </Link>
              <Link href="/reports">
                <Button variant="outline" className="w-full sm:w-auto bg-transparent">
                  রিপোর্ট দেখুন
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
