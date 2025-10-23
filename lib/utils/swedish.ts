// Swedish formatting utilities
export function formatSEK(amount: number): string {
  return new Intl.NumberFormat("sv-SE", {
    style: "currency",
    currency: "SEK",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date)
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("sv-SE", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

export function calculateVAT(amount: number, rate = 0.25): number {
  return amount * rate
}

export function calculateTotalWithVAT(amount: number, rate = 0.25): number {
  return amount * (1 + rate)
}

export function extractVATFromTotal(total: number, rate = 0.25): number {
  return total - total / (1 + rate)
}

export const formatSwedishCurrency = formatSEK
export const formatSwedishDate = formatDate
