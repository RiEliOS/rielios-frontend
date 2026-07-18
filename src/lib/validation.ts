import { z } from 'zod'

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/

export function sanitizeAmountInput(val: string): string {
  return val.trim().replace(/[$,\s]/g, '')
}

/** Required amount field. Strips currency symbols/commas (e.g. from browser autofill or pasted values) before validating. */
export const amountSchema = z.string()
  .transform(sanitizeAmountInput)
  .refine((v) => AMOUNT_PATTERN.test(v), 'Enter a valid amount')

/** Optional amount field: empty string is allowed, otherwise must match AMOUNT_PATTERN once sanitized. */
export const optionalAmountSchema = z.string()
  .transform(sanitizeAmountInput)
  .refine((v) => v === '' || AMOUNT_PATTERN.test(v), 'Enter a valid amount')
