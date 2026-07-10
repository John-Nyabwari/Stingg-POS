import { Router } from 'express'
import { config } from '../config'

const router = Router()

// In-memory store for STK push statuses (replace with DB in production)
const stkStatuses = new Map<string, any>()

function base64Encode(str: string): string {
  return Buffer.from(str, 'utf-8').toString('base64')
}

function generatePassword(timestamp: string): string {
  const data = `${config.daraja.shortcode}${config.daraja.passkey}${timestamp}`
  return base64Encode(data)
}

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

// Get OAuth token
async function getAccessToken(): Promise<string> {
  const auth = base64Encode(
    `${config.daraja.consumerKey}:${config.daraja.consumerSecret}`
  )

  const response = await fetch(
    `${config.daraja.baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
    {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    }
  )

  if (!response.ok) {
    throw new Error('Failed to get M-Pesa access token')
  }

  const data = await response.json()
  return data.access_token
}

// Initiate STK Push
router.post('/stkpush', async (req, res) => {
  const { phoneNumber, amount, accountReference } = req.body

  try {
    const token = await getAccessToken()
    const timestamp = getTimestamp()
    const password = generatePassword(timestamp)
    const formattedPhone = formatPhone(phoneNumber)

    const payload = {
      BusinessShortCode: config.daraja.shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: Math.round(amount),
      PartyA: formattedPhone,
      PartyB: config.daraja.shortcode,
      PhoneNumber: formattedPhone,
      CallBackURL: config.daraja.callbackUrl || `https://your-domain.com/api/mpesa/callback`,
      AccountReference: accountReference,
      TransactionDesc: `Payment for ${accountReference}`,
    }

    const response = await fetch(
      `${config.daraja.baseUrl}/mpesa/stkpush/v1/processrequest`,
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
      return res.status(500).json({ error: `STK Push failed: ${error}` })
    }

    const result = await response.json()
    res.json(result)
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to initiate M-Pesa payment' })
  }
})

// Check STK Push status
router.get('/status/:checkoutRequestId', async (req, res) => {
  const { checkoutRequestId } = req.params

  try {
    const token = await getAccessToken()
    const timestamp = getTimestamp()
    const password = generatePassword(timestamp)

    const response = await fetch(
      `${config.daraja.baseUrl}/mpesa/stkpushquery/v1/query`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          BusinessShortCode: config.daraja.shortcode,
          Password: password,
          Timestamp: timestamp,
          CheckoutRequestID: checkoutRequestId,
        }),
      }
    )

    if (!response.ok) {
      return res.status(500).json({ error: 'Failed to check STK status' })
    }

    const result = await response.json()
    res.json(result)
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to check STK status' })
  }
})

// M-Pesa callback URL
router.post('/callback', (req, res) => {
  const { Body } = req.body

  if (Body?.stkCallback) {
    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc } = Body.stkCallback

    stkStatuses.set(CheckoutRequestID, {
      merchantRequestId: MerchantRequestID,
      checkoutRequestId: CheckoutRequestID,
      resultCode: ResultCode,
      resultDesc: ResultDesc,
      timestamp: new Date().toISOString(),
    })

    console.log(`M-Pesa callback: ${CheckoutRequestID} - Code: ${ResultCode}`)
  }

  // Always respond 200 to Safaricom
  res.json({ ResultCode: 0, ResultDesc: 'Success' })
})

export default router
