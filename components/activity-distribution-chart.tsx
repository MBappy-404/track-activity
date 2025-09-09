"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Activity } from "lucide-react"

interface ActivityDistributionProps {
  data: Array<{
    name: string
    value: number
    color: string
    category: string
  }>
  timeFilter: string
}

export function ActivityDistributionChart({ data, timeFilter }: ActivityDistributionProps) {
  // Group data by category
  const categoryData = data.reduce(
    (acc, item) => {
      const category = item.category
      if (!acc[category]) {
        acc[category] = { name: category, value: 0, count: 0 }
      }
      acc[category].value += item.value
      acc[category].count += 1
      return acc
    },
    {} as Record<string, { name: string; value: number; count: number }>,
  )

  const categoryChartData = Object.values(categoryData).map((item, index) => ({
    ...item,
    color: ["#10b981", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"][index % 5],
  }))

  const getTimeFilterText = () => {
    switch (timeFilter) {
      case "today":
        return "আজকের"
      case "week":
        return "সাপ্তাহিক"
      case "month":
        return "মাসিক"
      case "year":
        return "বার্ষিক"
      default:
        return ""
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Individual Activities Pie Chart */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Activity className="w-4 h-4 text-primary" />
            {getTimeFilterText()} কার্যক্রমের বিতরণ
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.length > 0 ? (
            <div className="w-full h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, name]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">কোনো ডেটা পাওয়া যায়নি</div>
          )}
        </CardContent>
      </Card>

      {/* Category-wise Bar Chart */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="w-4 h-4 text-primary" />
            বিভাগ অনুযায়ী বিতরণ
          </CardTitle>
        </CardHeader>
        <CardContent>
          {categoryChartData.length > 0 ? (
            <div className="w-full h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    formatter={(value, name) => [
                      name === "value" ? `মোট: ${value}` : `কার্যক্রম: ${value}টি`,
                      name === "value" ? "মোট পরিমাণ" : "কার্যক্রম সংখ্যা",
                    ]}
                  />
                  <Bar dataKey="value" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">কোনো ডেটা পাওয়া যায়নি</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
