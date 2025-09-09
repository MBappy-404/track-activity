import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { NavigationButton } from "@/components/navigation-button"
import { Suspense } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "দৈনিক কার্যক্রম ট্র্যাকার",
  description: "বাংলা দৈনিক কার্যক্রম ট্র্যাকিং অ্যাপ্লিকেশন",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Suspense fallback={null}>
          {children}
          <NavigationButton />
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
