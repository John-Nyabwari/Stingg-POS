import { Router } from 'express'
import { supabase } from '../supabase'

const router = Router()

// List all customers
router.get('/', async (_req, res) => {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('name')

  if (error) return res.status(500).json({ error: error.message })

  // Convert snake_case to camelCase for frontend
  const customers = (data || []).map(c => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    cardNumber: c.card_number,
    points: c.points,
    totalSpent: c.total_spent,
    visits: c.visits,
    createdAt: c.created_at,
  }))

  res.json(customers)
})

// Get customer by card number
router.get('/card/:cardNumber', async (req, res) => {
  const { cardNumber } = req.params

  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('card_number', cardNumber)
    .single()

  if (error || !data) return res.status(404).json({ error: 'Customer not found' })

  res.json({
    id: data.id,
    name: data.name,
    phone: data.phone,
    cardNumber: data.card_number,
    points: data.points,
    totalSpent: data.total_spent,
    visits: data.visits,
    createdAt: data.created_at,
  })
})

// Create customer
router.post('/', async (req, res) => {
  const { name, phone, cardNumber, points, totalSpent, visits } = req.body

  const { data, error } = await supabase
    .from('customers')
    .insert({
      name,
      phone,
      card_number: cardNumber,
      points: points || 0,
      total_spent: totalSpent || 0,
      visits: visits || 0,
    })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })

  res.json({
    id: data.id,
    name: data.name,
    phone: data.phone,
    cardNumber: data.card_number,
    points: data.points,
    totalSpent: data.total_spent,
    visits: data.visits,
    createdAt: data.created_at,
  })
})

// Update customer
router.put('/:id', async (req, res) => {
  const { id } = req.params
  const updates = req.body

  const dbUpdates: any = {}
  if (updates.name !== undefined) dbUpdates.name = updates.name
  if (updates.phone !== undefined) dbUpdates.phone = updates.phone
  if (updates.cardNumber !== undefined) dbUpdates.card_number = updates.cardNumber
  if (updates.card_number !== undefined) dbUpdates.card_number = updates.card_number
  if (updates.points !== undefined) dbUpdates.points = updates.points
  if (updates.totalSpent !== undefined) dbUpdates.total_spent = updates.totalSpent
  if (updates.total_spent !== undefined) dbUpdates.total_spent = updates.total_spent
  if (updates.visits !== undefined) dbUpdates.visits = updates.visits

  const { data, error } = await supabase
    .from('customers')
    .update(dbUpdates)
    .eq('id', id)
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })

  res.json({
    id: data.id,
    name: data.name,
    phone: data.phone,
    cardNumber: data.card_number,
    points: data.points,
    totalSpent: data.total_spent,
    visits: data.visits,
    createdAt: data.created_at,
  })
})

// Delete customer
router.delete('/:id', async (req, res) => {
  const { id } = req.params

  const { error } = await supabase
    .from('customers')
    .delete()
    .eq('id', id)

  if (error) return res.status(500).json({ error: error.message })
  res.json({ success: true })
})

export default router
