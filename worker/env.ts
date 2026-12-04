export type Env = {
  ASSETS: { fetch: (request: Request) => Promise<Response> }
  LIMITER?: { limit: (options: { key: string }) => Promise<{ success: boolean }> }
  SUPABASE_URL?: string
  /** Secret (sb_secret_…). Never expose to the browser. */
  SUPABASE_SECRET_KEY?: string
  /** Legacy name and format of the same secret. */
  SUPABASE_SERVICE_ROLE_KEY?: string
  RAZORPAY_KEY_ID?: string
  RAZORPAY_KEY_SECRET?: string
  RAZORPAY_WEBHOOK_SECRET?: string
  /** Which code channels to offer when Supabase phone sign-in is on: "sms" (default), "whatsapp" or "sms,whatsapp". */
  OTP_CHANNELS?: string
  /** "mock" enables the built-in payment simulator when no Razorpay keys are set. */
  PAYMENT_MODE?: string
  /** Live Razorpay keys are refused unless this is exactly "true". */
  PAYMENTS_LIVE?: string
}

export type PaymentMode = 'razorpay' | 'mock' | 'disabled'

export const secretKey = (env: Env) => env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY

export const isConfigured = (env: Env) => Boolean(env.SUPABASE_URL && secretKey(env))

export function paymentMode(env: Env): PaymentMode {
  const id = env.RAZORPAY_KEY_ID
  if (id || env.RAZORPAY_KEY_SECRET) {
    if (!id || !env.RAZORPAY_KEY_SECRET) return 'disabled'
    if (!id.startsWith('rzp_test_') && env.PAYMENTS_LIVE !== 'true') return 'disabled'
    return 'razorpay'
  }
  return env.PAYMENT_MODE === 'mock' ? 'mock' : 'disabled'
}

export type OtpChannel = 'sms' | 'whatsapp'

export function otpChannels(env: Env): OtpChannel[] {
  const wanted = (env.OTP_CHANNELS || 'sms').toLowerCase().split(',').map((item) => item.trim())
  return (['sms', 'whatsapp'] as const).filter((channel) => wanted.includes(channel))
}
