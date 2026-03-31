import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Safely parses a value to a number. Returns the fallback if NaN or invalid.
 */
export function safeNumber(value: any, fallback: number = 0): number {
  if (typeof value === 'number') {
    return isNaN(value) ? fallback : value;
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? fallback : parsed;
  }
  return fallback;
}

/**
 * Safely divides two numbers avoiding division by zero or NaN results.
 */
export function safeDivision(numerator: any, denominator: any, fallback: number = 0): number {
  const num = safeNumber(numerator);
  const den = safeNumber(denominator);
  if (den === 0) return fallback;
  return num / den;
}

/**
 * Safely formats a decimal to a percentage string (e.g., 0.854 -> "85.4%").
 */
export function formatPercentage(value: any, fallback: string = '0.0%'): string {
  const num = safeNumber(value);
  return `${(num * 100).toFixed(1)}%`;
}

/**
 * Safely converts any value to a string, returning a fallback if null/undefined.
 * Essential for `.toLowerCase()` or `.includes()` operations on dynamic data.
 */
export function safeString(value: any, fallback: string = ''): string {
  if (value === null || value === undefined) {
    return fallback;
  }
  return String(value);
}
