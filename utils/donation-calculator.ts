export interface DonationCalculation {
  amount: number
  percentage: number
  category: string
  description: string
}

export function calculateDonationPercentage(amount: number): DonationCalculation {
  if (amount <= 0) {
    return {
      amount: 0,
      percentage: 0,
      category: "কোনো দান নেই",
      description: "আজ কোনো দান করেননি",
    }
  }

  // Progressive percentage calculation
  // Lower amounts get lower percentages, higher amounts get higher percentages
  // But designed so that even very high amounts don't reach 100%
  let percentage: number
  let category: string
  let description: string

  if (amount <= 10) {
    percentage = Math.min(amount * 1.5, 15) // 1 taka = 1.5%, max 15% for 10 taka
    category = "ছোট দান"
    description = "প্রতিটি টাকা গুরুত্বপূর্ণ"
  } else if (amount <= 50) {
    percentage = 15 + (amount - 10) * 0.5 // 15% + 0.5% per taka above 10
    category = "মাঝারি দান"
    description = "ভালো দানের অভ্যাস"
  } else if (amount <= 100) {
    percentage = 35 + (amount - 50) * 0.3 // 35% + 0.3% per taka above 50
    category = "বড় দান"
    description = "উদার দানশীলতা"
  } else if (amount <= 500) {
    percentage = 50 + (amount - 100) * 0.1 // 50% + 0.1% per taka above 100
    category = "অসাধারণ দান"
    description = "অত্যন্ত উদার"
  } else if (amount <= 1000) {
    percentage = 90 + (amount - 500) * 0.02 // 90% + 0.02% per taka above 500
    category = "বিশাল দান"
    description = "অসাধারণ দানশীলতা"
  } else {
    // For amounts above 1000, the percentage grows very slowly
    percentage = 100 + Math.log10(amount - 999) * 5 // Logarithmic growth
    category = "মহান দান"
    description = "অতুলনীয় দানশীলতা"
  }

  // Cap at reasonable maximum (around 120% for very high amounts)
  percentage = Math.min(percentage, 120)

  return {
    amount,
    percentage: Math.round(percentage * 100) / 100, // Round to 2 decimal places
    category,
    description,
  }
}

// New function for pie chart donation values (capped at reasonable levels)
export function calculateDonationForPieChart(amount: number): number {
  if (amount <= 0) return 0

  let percentage: number

  if (amount <= 100) {
    percentage = amount * 0.3 // 1 taka = 0.3%, max 30% for 100 taka
  } else if (amount <= 1000) {
    percentage = 30 + (amount - 100) * 0.02 // 30% + 0.02% per taka above 100
  } else if (amount <= 10000) {
    percentage = 48 + (amount - 1000) * 0.002 // 48% + 0.002% per taka above 1000
  } else if (amount <= 100000) {
    percentage = 66 + (amount - 10000) * 0.0001 // 66% + 0.0001% per taka above 10000
  } else {
    percentage = 75 + Math.log10(amount - 99999) * 2 // Very slow growth for huge amounts
  }

  // Cap at 80% maximum for pie chart
  return Math.min(percentage, 80)
}

export function getDonationStats(donations: number[]): {
  totalAmount: number
  averageAmount: number
  averagePercentage: number
  bestDay: { amount: number; percentage: number }
  donationDays: number
} {
  const validDonations = donations.filter((d) => d > 0)

  if (validDonations.length === 0) {
    return {
      totalAmount: 0,
      averageAmount: 0,
      averagePercentage: 0,
      bestDay: { amount: 0, percentage: 0 },
      donationDays: 0,
    }
  }

  const totalAmount = validDonations.reduce((sum, amount) => sum + amount, 0)
  const averageAmount = totalAmount / validDonations.length

  const calculations = validDonations.map(calculateDonationPercentage)
  const averagePercentage = calculations.reduce((sum, calc) => sum + calc.percentage, 0) / calculations.length

  const bestCalculation = calculations.reduce((best, current) =>
    current.percentage > best.percentage ? current : best,
  )

  return {
    totalAmount,
    averageAmount: Math.round(averageAmount * 100) / 100,
    averagePercentage: Math.round(averagePercentage * 100) / 100,
    bestDay: { amount: bestCalculation.amount, percentage: bestCalculation.percentage },
    donationDays: validDonations.length,
  }
}
