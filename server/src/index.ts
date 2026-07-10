import express from 'express'
import cors from 'cors'
import { config } from './config'
import productsRouter from './routes/products'
import customersRouter from './routes/customers'
import transactionsRouter from './routes/transactions'
import mpesaRouter from './routes/mpesa'

const app = express()

app.use(cors())
app.use(express.json())

// Routes
app.use('/api/products', productsRouter)
app.use('/api/customers', customersRouter)
app.use('/api/transactions', transactionsRouter)
app.use('/api/mpesa', mpesaRouter)

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(config.port, () => {
  console.log(`Stingg API server running on http://localhost:${config.port}`)
})
