import { Router } from 'express'
import { supabase } from '../supabase'

const router = Router()

// List all products
router.get('/', async (_req, res) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('name')

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// Create product
router.post('/', async (req, res) => {
  const { name, barcode, price, cost, stock, category, image, batchCode, points } = req.body

  const { data, error } = await supabase
    .from('products')
    .insert({ name, barcode, price, cost, stock, category, image, batch_code: batchCode, points })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// Batch create products
router.post('/batch', async (req, res) => {
  const { products } = req.body

  const rows = products.map((p: any) => ({
    name: p.name,
    barcode: p.barcode,
    price: p.price,
    cost: p.cost,
    stock: p.stock,
    category: p.category,
    image: p.image,
    batch_code: p.batchCode,
    points: p.points,
  }))

  const { data, error } = await supabase
    .from('products')
    .insert(rows)
    .select()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// Update product
router.put('/:id', async (req, res) => {
  const { id } = req.params
  const updates = req.body

  // Convert camelCase to snake_case for Supabase
  const dbUpdates: any = {}
  if (updates.name !== undefined) dbUpdates.name = updates.name
  if (updates.barcode !== undefined) dbUpdates.barcode = updates.barcode
  if (updates.price !== undefined) dbUpdates.price = updates.price
  if (updates.cost !== undefined) dbUpdates.cost = updates.cost
  if (updates.stock !== undefined) dbUpdates.stock = updates.stock
  if (updates.category !== undefined) dbUpdates.category = updates.category
  if (updates.image !== undefined) dbUpdates.image = updates.image
  if (updates.batchCode !== undefined) dbUpdates.batch_code = updates.batchCode
  if (updates.batch_code !== undefined) dbUpdates.batch_code = updates.batch_code
  if (updates.points !== undefined) dbUpdates.points = updates.points

  const { data, error } = await supabase
    .from('products')
    .update(dbUpdates)
    .eq('id', id)
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// Delete product
router.delete('/:id', async (req, res) => {
  const { id } = req.params

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)

  if (error) return res.status(500).json({ error: error.message })
  res.json({ success: true })
})

export default router
