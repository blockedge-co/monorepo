import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatValue(value: number) {
  if (value >= 1000000) {
    return {
      value: (value / 1000000).toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 }),
      unit: 'M tCO2e'
    }
  } else if (value >= 1000) {
    return {
      value: (value / 1000).toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 }),
      unit: 'K tCO2e'
    }
  } else {
    return {
      value: value.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 }),
      unit: 'tCO2e'
    }
  }
}
