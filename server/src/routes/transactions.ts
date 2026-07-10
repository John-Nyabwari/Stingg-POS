import { Router } from 'express'
import { supabase } from '../supabase'

const router = Router()

// List transactions
router.get('/', async (req, res) => {
  const { from, to } = req.query

  let query = supabase
    .from('transactions')
    .select('*')
    .order('timestamp', { ascending: false })

  if (from) query = query.gte('timestamp', from)
  if (to) query = query.lte('timestamp', to)

  const { data, error } = await query

  if (error) return res.status(500).json({ error: error.message })

  // Convert snake_case to camelCase
  const transactions = (data || []).map(t => ({
    id: t.id,
    items: t.items,
    subtotal: t.subtotal,
    discount: t.discount,
    total: t.total,
    paymentMethod: t.payment_method,
    customerId: t.customer_id,
    mpesaNumber: t.mpesa_number,
    cashReceived: t.cash_received,
    change: t.change,
    pointsEarned: t.points_earned,
    pointsRedeemed: t.points_redeemed,
    timestamp: t.timestamp,
    cashierId: t.cashier_id,
    cashierName: t.cashier_name,
  }))

  res.json(transactions)
})

// Create transaction (process sale)
router.post('/', async (req, res) => {
  const {
    items, subtotal, discount, total, paymentMethod,
    customerId, mpesaNumber, cashReceived, change,
    pointsEarned, pointsRedeemed, cashierId, cashierName,
  } = req.body

  // 1. Insert transaction
  const { data: transaction, error: txError } = await supabase
    .from('transactions')
    .insert({
      items,
      subtotal,
      discount,
      total,
      payment_method: paymentMethod,
      customer_id: customerId || null,
      mpesa_number: mpesaNumber || null,
      cash_received: cashReceived || null,
      change: change || null,
      points_earned: pointsEarned || 0,
      points_redeemed: pointsRedeemed || 0,
      cashier_id: cashierId,
      cashier_name: cashierName,
    })
    .select()
    .single()

  if (txError) return res.status(500).json({ error: txError.message })

  // 2. Deduct stock for each item
  for (const item of items) {
    await supabase
      .from('products')
      .update({ stock: Math.max(0, (item.product.stock || 0) - item.quantity) })
      .eq('id', item.product.id)
  }

  // 3. Update customer points
  if (customerId) {
    const { data: customer } = await supabase
      .from('customers')
      .select('points, total_spent, visits')
      .eq('id', customerId)
      .single()

    if (customer) {
      await supabase
        .from('customers')
        .update({
          points: customer.points + (pointsEarned || 0) - (pointsRedeemed || 0),
          total_spent: customer.total_spent + total,
          visits: customer.visits + 1,
        })
        .eq('id', customerId)
    }
  }

  res.json({
    id: transaction.id,
    items: transaction.items,
    subtotal: transaction.subtotal,
    discount: transaction.discount,
    total: transaction.total,
    paymentMethod: transaction.payment_method,
    customerId: transaction.customer_id,
    mpesaNumber: transaction.mpesa_number,
    cashReceived: transaction.cash_received,
    change: transaction.change,
    pointsEarned: transaction.points_earned,
    pointsRedeemed: transaction.points_redeemed,
    timestamp: transaction.timestamp,
    cashierId: transaction.cashier_id,
    cashierName: transaction.cashier_name,
  })
})

export default router
