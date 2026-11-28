/** 250000 → "250 000 so'm" */
export function formatPrice(amount: number): string {
  const grouped = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return `${grouped} so'm`
}

/** Normalises Uzbek phone numbers to +998XXXXXXXXX, or returns null if invalid. */
export function normalizeUzPhone(input: string): string | null {
  const digits = input.replace(/\D/g, '')
  if (digits.length === 9) return `+998${digits}`
  if (digits.length === 12 && digits.startsWith('998')) return `+${digits}`
  return null
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) && email.length <= 254
}

/** Today's date in Tashkent as YYYY-MM-DD (for the delivery date picker). */
export function tashkentToday(offsetDays = 0): string {
  const now = new Date(Date.now() + offsetDays * 86_400_000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(now)
}
