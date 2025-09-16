import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Locale } from "@/libs/i18n"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, locale: Locale) {
  const isTH = locale === "th"
  return new Intl.NumberFormat(isTH ? "th-TH" : "en-US", {
    style: "currency",
    currency: isTH ? "THB" : "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}
