import { create } from 'zustand'
import { Product, CartItem, Customer, Transaction, View, PaymentMethod } from '../types'
import { productsApi, customersApi, transactionsApi } from '../services/api'

interface POSState {
  view: View
  setView: (view: View) => void

  products: Product[]
  productsLoaded: boolean
  loadProducts: () => Promise<void>
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>
  deleteProduct: (id: string) => Promise<void>
  addBatchProducts: (products: Omit<Product, 'id'>[]) => Promise<void>

  cart: CartItem[]
  addToCart: (product: Product) => void
  removeFromCart: (productId: string) => void
  updateCartQuantity: (productId: string, quantity: number) => void
  applyDiscount: (productId: string, discount: number) => void
  clearCart: () => void

  customers: Customer[]
  customersLoaded: boolean
  loadCustomers: () => Promise<void>
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => Promise<void>
  updateCustomer: (id: string, updates: Partial<Customer>) => Promise<void>
  deleteCustomer: (id: string) => Promise<void>
  getCustomerByCard: (cardNumber: string) => Customer | undefined

  transactions: Transaction[]
  transactionsLoaded: boolean
  loadTransactions: () => Promise<void>
  processTransaction: (paymentMethod: PaymentMethod, options?: {
    customerId?: string
    mpesaNumber?: string
    cashReceived?: number
  }) => Promise<Transaction | null>

  selectedCustomer: Customer | null
  setSelectedCustomer: (customer: Customer | null) => void

  userName: string
  setUserName: (name: string) => void

  clearAllData: () => void
}

export const useStore = create<POSState>()((set, get) => ({
  view: 'pos',
  setView: (view) => set({ view }),

  products: [],
  productsLoaded: false,
  loadProducts: async () => {
    try {
      const products = await productsApi.list()
      set({ products, productsLoaded: true })
    } catch (e) {
      console.error('Failed to load products:', e)
    }
  },
  addProduct: async (product) => {
    const created = await productsApi.create(product)
    set((state) => ({ products: [...state.products, created] }))
  },
  updateProduct: async (id, updates) => {
    const updated = await productsApi.update(id, updates)
    set((state) => ({
      products: state.products.map((p) => (p.id === id ? updated : p)),
    }))
  },
  deleteProduct: async (id) => {
    await productsApi.delete(id)
    set((state) => ({
      products: state.products.filter((p) => p.id !== id),
    }))
  },
  addBatchProducts: async (products) => {
    const created = await productsApi.batchCreate(products)
    set((state) => ({ products: [...state.products, ...created] }))
  },

  cart: [],
  addToCart: (product) =>
    set((state) => {
      const existing = state.cart.find((item) => item.product.id === product.id)
      if (existing) {
        return {
          cart: state.cart.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        }
      }
      return { cart: [...state.cart, { product, quantity: 1, discount: 0 }] }
    }),
  removeFromCart: (productId) =>
    set((state) => ({
      cart: state.cart.filter((item) => item.product.id !== productId),
    })),
  updateCartQuantity: (productId, quantity) =>
    set((state) => ({
      cart: quantity <= 0
        ? state.cart.filter((item) => item.product.id !== productId)
        : state.cart.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item
          ),
    })),
  applyDiscount: (productId, discount) =>
    set((state) => ({
      cart: state.cart.map((item) =>
        item.product.id === productId
          ? { ...item, discount: Math.min(100, Math.max(0, discount)) }
          : item
      ),
    })),
  clearCart: () => set({ cart: [] }),

  customers: [],
  customersLoaded: false,
  loadCustomers: async () => {
    try {
      const customers = await customersApi.list()
      set({ customers, customersLoaded: true })
    } catch (e) {
      console.error('Failed to load customers:', e)
    }
  },
  addCustomer: async (customer) => {
    const created = await customersApi.create(customer)
    set((state) => ({ customers: [...state.customers, created] }))
  },
  updateCustomer: async (id, updates) => {
    const updated = await customersApi.update(id, updates)
    set((state) => ({
      customers: state.customers.map((c) => (c.id === id ? updated : c)),
    }))
  },
  deleteCustomer: async (id) => {
    await customersApi.delete(id)
    set((state) => ({
      customers: state.customers.filter((c) => c.id !== id),
    }))
  },
  getCustomerByCard: (cardNumber) =>
    get().customers.find((c) => c.cardNumber === cardNumber),

  transactions: [],
  transactionsLoaded: false,
  loadTransactions: async () => {
    try {
      const transactions = await transactionsApi.list()
      set({ transactions, transactionsLoaded: true })
    } catch (e) {
      console.error('Failed to load transactions:', e)
    }
  },
  processTransaction: async (paymentMethod, options) => {
    const state = get()
    if (state.cart.length === 0) return null

    const subtotal = state.cart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    )
    const discount = state.cart.reduce(
      (sum, item) =>
        sum + (item.product.price * item.quantity * item.discount) / 100,
      0
    )
    const total = subtotal - discount
    const pointsEarned = Math.floor(total)
    const pointsRedeemed = paymentMethod === 'points' ? Math.ceil(total) : 0

    const transaction = await transactionsApi.create({
      items: state.cart,
      subtotal,
      discount,
      total,
      paymentMethod,
      customerId: options?.customerId,
      mpesaNumber: options?.mpesaNumber,
      cashReceived: options?.cashReceived,
      change: options?.cashReceived ? Math.max(0, options.cashReceived - total) : undefined,
      pointsEarned,
      pointsRedeemed,
      cashierId: 'cashier-1',
      cashierName: state.userName,
    })

    // Update local state
    const updatedProducts = state.products.map((p) => {
      const cartItem = state.cart.find((item) => item.product.id === p.id)
      if (cartItem) {
        return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) }
      }
      return p
    })

    let updatedCustomers = state.customers
    if (options?.customerId) {
      updatedCustomers = state.customers.map((c) => {
        if (c.id === options.customerId) {
          return {
            ...c,
            points: c.points + pointsEarned - pointsRedeemed,
            totalSpent: c.totalSpent + total,
            visits: c.visits + 1,
          }
        }
        return c
      })
    }

    set({
      cart: [],
      products: updatedProducts,
      transactions: [...state.transactions, transaction],
      customers: updatedCustomers,
      selectedCustomer: null,
    })

    return transaction
  },

  selectedCustomer: null,
  setSelectedCustomer: (customer) => set({ selectedCustomer: customer }),

  userName: 'Admin',
  setUserName: (name) => set({ userName: name }),

  clearAllData: () => {
    set({
      products: [],
      customers: [],
      transactions: [],
      cart: [],
      selectedCustomer: null,
    })
  },
}))
