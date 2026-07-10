import dotenv from 'dotenv'
dotenv.config()

export const config = {
  port: parseInt(process.env.PORT || '4000'),
  supabase: {
    url: process.env.SUPABASE_URL!,
    anonKey: process.env.SUPABASE_ANON_KEY!,
  },
  daraja: {
    consumerKey: process.env.DARAJA_CONSUMER_KEY!,
    consumerSecret: process.env.DARAJA_CONSUMER_SECRET!,
    baseUrl: process.env.DARAJA_BASE_URL || 'https://sandbox.safaricom.co.ke',
    shortcode: process.env.DARAJA_SHORTCODE!,
    passkey: process.env.DARAJA_PASSKEY!,
    callbackUrl: process.env.DARAJA_CALLBACK_URL || '',
  },
}
