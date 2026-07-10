import { Product, Customer, Transaction, PaymentMethod } from '../types'

const API_BASE = '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Request failed')
  }
  return res.json()
}

// Products
export const productsApi = {
  list: () => request<Product[]>('/products'),

  create: (product: Omit<Product, 'id'>) =>
    request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    }),

  update: (id: string, updates: Partial<Product>) =>
    request<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  delete: (id: string) =>
    request<{ success: boolean }>(`/products/${id}`, {
      method: 'DELETE',
    }),

  batchCreate: (products: Omit<Product, 'id'>[]) =>
    request<Product[]>('/products/batch', {
      method: 'POST',
      body: JSON.stringify({ products }),
    }),
}

// Customers
export const customersApi = {
  list: () => request<Customer[]>('/customers'),

  getByCard: (cardNumber: string) =>
    request<Customer>(`/customers/card/${cardNumber}`),

  create: (customer: Omit<Customer, 'id' | 'createdAt'>) =>
    request<Customer>('/customers', {
      method: 'POST',
      body: JSON.stringify(customer),
    }),

  update: (id: string, updates: Partial<Customer>) =>
    request<Customer>(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  delete: (id: string) =>
    request<{ success: boolean }>(`/customers/${id}`, {
      method: 'DELETE',
    }),
}

// Transactions
export const transactionsApi = {
  list: (filters?: { from?: string; to?: string }) => {
    const params = new URLSearchParams()
    if (filters?.from) params.set('from', filters.from)
    if (filters?.to) params.set('to', filters.to)
    const qs = params.toString()
    return request<Transaction[]>(`/transactions${qs ? `?${qs}` : ''}`)
  },

  create: (data: {
    items: any[]
    subtotal: number
    discount: number
    total: number
    paymentMethod: PaymentMethod
    customerId?: string
    mpesaNumber?: string
    cashReceived?: number
    change?: number
    pointsEarned: number
    pointsRedeemed: number
    cashierId: string
    cashierName: string
  }) =>
    request<Transaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}

// M-Pesa
export const mpesaApi = {
  stkPush: (phoneNumber: string, amount: number, accountReference: string) =>
    request<any>('/mpesa/stkpush', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, amount, accountReference }),
    }),

  checkStatus: (checkoutRequestId: string) =>
    request<any>(`/mpesa/status/${checkoutRequestId}`),
}
