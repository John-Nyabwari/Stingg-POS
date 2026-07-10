# Stingg POS Backend

## Setup

### 1. Create Supabase Project
1. Go to https://supabase.com and create a new project
2. In the SQL Editor, run the contents of `server/setup.sql`
3. Copy your Project URL and anon key from Settings > API

### 2. Configure Environment
Edit `server/.env` with your Supabase credentials:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

### 3. Run
From the project root:
```bash
npm run dev
```

This starts both the frontend (port 3000) and backend (port 4000).

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | List all products |
| POST | /api/products | Create product |
| PUT | /api/products/:id | Update product |
| DELETE | /api/products/:id | Delete product |
| POST | /api/products/batch | Batch create products |
| GET | /api/customers | List all customers |
| GET | /api/customers/card/:cardNumber | Lookup by card |
| POST | /api/customers | Create customer |
| PUT | /api/customers/:id | Update customer |
| DELETE | /api/customers/:id | Delete customer |
| GET | /api/transactions | List transactions |
| POST | /api/transactions | Process transaction |
| POST | /api/mpesa/stkpush | Initiate M-Pesa payment |
| GET | /api/mpesa/status/:checkoutId | Check M-Pesa status |
| POST | /api/mpesa/callback | M-Pesa callback URL |
