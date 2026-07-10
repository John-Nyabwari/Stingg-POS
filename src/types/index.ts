export interface Product {
  id: string
  name: string
  barcode: string
  price: number
  cost: number
  stock: number
  category: string
  image?: string
  batchCode?: string
  points: number
}

export interface CartItem {
  product: Product
  quantity: number
  discount: number
}

export interface Customer {
  id: string
  name: string
  phone: string
  cardNumber: string
  points: number
  totalSpent: number
  visits: number
  createdAt: Date
}

export type PaymentMethod = 'cash' | 'card' | 'mpesa' | 'points'

export interface Transaction {
  id: string
  items: CartItem[]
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
  timestamp: Date
  cashierId: string
  cashierName: string
}

export type View = 'pos' | 'admin' | 'inventory' | 'customers' | 'settings' | 'inquiry' | 'profile'
