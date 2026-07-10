import { DARAJA_CONFIG } from '../config/daraja'

interface STKPushResponse {
  MerchantRequestID: string
  CheckoutRequestID: string
  ResponseCode: string
  ResponseDescription: string
  CustomerMessage: string
}

interface TokenResponse {
  access_token: string
  expires_in: string
}

// Browser-safe Base64 encode
function base64Encode(str: string): string {
  return btoa(unescape(encodeURIComponent(str)))
}

// Get OAuth token
export async function getAccessToken(): Promise<string> {
  const auth = base64Encode(
    `${DARAJA_CONFIG.consumerKey}:${DARAJA_CONFIG.consumerSecret}`
  )

  const response = await fetch(
    `${DARAJA_CONFIG.baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
    {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    }
  )

  if (!response.ok) {
    throw new Error('Failed to get access token')
  }

  const data: TokenResponse = await response.json()
  return data.access_token
}

// Generate password for STK push
function generatePassword(timestamp: string): string {
  const data = `${DARAJA_CONFIG.shortcode}${DARAJA_CONFIG.passkey}${timestamp}`
  return base64Encode(data)
}

// Format phone number (remove +, ensure 254 prefix)
function formatPhone(phone: string): string {
  let cleaned = phone.replace(/\D/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '254' + cleaned.slice(1)
  }
  if (!cleaned.startsWith('254')) {
    cleaned = '254' + cleaned
  }
  return cleaned
}

// Get current timestamp in Daraja format (YYYYMMDDHHmmss)
function getTimestamp(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  return `${year}${month}${day}${hours}${minutes}${seconds}`
}

// Initiate STK Push
export async function initiateSTKPush(
  phoneNumber: string,
  amount: number,
  accountReference: string
): Promise<STKPushResponse> {
  const token = await getAccessToken()
  const timestamp = getTimestamp()
  const password = generatePassword(timestamp)
  const formattedPhone = formatPhone(phoneNumber)

  const payload = {
    BusinessShortCode: DARAJA_CONFIG.shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: Math.round(amount),
    PartyA: formattedPhone,
    PartyB: DARAJA_CONFIG.shortcode,
    PhoneNumber: formattedPhone,
    CallBackURL: DARAJA_CONFIG.callbackUrl || `https://your-domain.com/mpesa/callback`,
    AccountReference: accountReference,
    TransactionDesc: `Payment for ${accountReference}`,
  }

  const response = await fetch(
    `${DARAJA_CONFIG.baseUrl}/mpesa/stkpush/v1/processrequest`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  )

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`STK Push failed: ${error}`)
  }

  return response.json()
}

// Check STK Push status
export async function checkSTKStatus(
  checkoutRequestId: string
): Promise<any> {
  const token = await getAccessToken()
  const timestamp = getTimestamp()
  const password = generatePassword(timestamp)

  const response = await fetch(
    `${DARAJA_CONFIG.baseUrl}/mpesa/stkpushquery/v1/query`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        BusinessShortCode: DARAJA_CONFIG.shortcode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      }),
    }
  )

  if (!response.ok) {
    throw new Error('Failed to check STK status')
  }

  return response.json()
}
