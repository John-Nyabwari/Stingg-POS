import { useStore } from '../store/useStore'
import { TrendingUp, Calendar, DollarSign, ShoppingCart, Users, Award } from 'lucide-react'

export function Reports() {
  const { transactions, products, customers } = useStore()

  // Revenue Analytics
  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0)
  const totalDiscounts = transactions.reduce((sum, t) => sum + t.discount, 0)
  const totalCost = transactions.reduce((sum, t) => 
    sum + t.items.reduce((s, item) => s + item.product.cost * item.quantity, 0), 0
  )
  const profit = totalRevenue - totalCost
  const profitMargin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0

  // Category Performance
  const categorySales: Record<string, { revenue: number; count: number }> = {}
  transactions.forEach((t) => {
    t.items.forEach((item) => {
      const cat = item.product.category
      if (!categorySales[cat]) {
        categorySales[cat] = { revenue: 0, count: 0 }
      }
      categorySales[cat].revenue += item.product.price * item.quantity
      categorySales[cat].count += item.quantity
    })
  })
  const categoryPerformance = Object.entries(categorySales)
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.revenue - a.revenue)

  // Payment Methods
  const paymentMethods: Record<string, { count: number; total: number }> = {}
  transactions.forEach((t) => {
    if (!paymentMethods[t.paymentMethod]) {
      paymentMethods[t.paymentMethod] = { count: 0, total: 0 }
    }
    paymentMethods[t.paymentMethod].count++
    paymentMethods[t.paymentMethod].total += t.total
  })

  // Customer Insights
  const totalPointsEarned = transactions.reduce((sum, t) => sum + t.pointsEarned, 0)
  const pointsRedeemed = transactions.reduce((sum, t) => sum + t.pointsRedeemed, 0)
  const avgCustomerSpend = customers.length > 0 
    ? customers.reduce((sum, c) => sum + c.totalSpent, 0) / customers.length 
    : 0

  // Low Stock Alert
  const lowStockProducts = products.filter((p) => p.stock < 10).sort((a, b) => a.stock - b.stock)

  return (
    <div className="p-6 h-screen overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          Sales <span className="text-stingg-teal">Reports</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Analytics and insights for your business</p>
      </div>

      {/* Revenue Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-stingg-teal/10 flex items-center justify-center">
              <DollarSign className="text-stingg-teal" size={24} />
            </div>
            <div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total Revenue</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>KES {totalRevenue.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="glass rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-stingg-green/10 flex items-center justify-center">
              <TrendingUp className="text-stingg-green" size={24} />
            </div>
            <div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Profit</p>
              <p className="text-2xl font-bold text-stingg-green">KES {profit.toFixed(2)}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{profitMargin.toFixed(1)}% margin</p>
            </div>
          </div>
        </div>

        <div className="glass rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-stingg-gold/10 flex items-center justify-center">
              <ShoppingCart className="text-stingg-gold" size={24} />
            </div>
            <div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Transactions</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{transactions.length}</p>
            </div>
          </div>
        </div>

        <div className="glass rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-stingg-gold/10 flex items-center justify-center">
              <Award className="text-stingg-gold" size={24} />
            </div>
            <div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Points Earned</p>
              <p className="text-2xl font-bold text-stingg-gold">{totalPointsEarned}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{pointsRedeemed} redeemed</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Category Performance */}
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Category Performance</h3>
          {categoryPerformance.length === 0 ? (
            <div className="h-48 flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
              <p>No data available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {categoryPerformance.map((cat, idx) => {
                const maxRevenue = Math.max(...categoryPerformance.map((c) => c.revenue))
                return (
                  <div key={idx}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{cat.category}</span>
                      <span className="text-stingg-teal font-semibold">KES {cat.revenue.toFixed(2)}</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--border-color)' }}>
                      <div
                        className="h-full bg-gradient-to-r from-stingg-teal to-stingg-green rounded-full"
                        style={{ width: `${(cat.revenue / maxRevenue) * 100}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Payment Methods */}
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Payment Methods</h3>
          {Object.keys(paymentMethods).length === 0 ? (
            <div className="h-48 flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
              <p>No data available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(paymentMethods).map(([method, data]) => {
                const maxTotal = Math.max(...Object.values(paymentMethods).map((p) => p.total))
                const colors: Record<string, string> = {
                  cash: 'from-stingg-green to-emerald-400',
                  card: 'from-stingg-teal to-cyan-400',
                  points: 'from-stingg-gold to-yellow-400',
                }
                return (
                  <div key={method}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm capitalize" style={{ color: 'var(--text-primary)' }}>{method}</span>
                      <div className="text-right">
                        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>KES {data.total.toFixed(2)}</span>
                        <span className="text-xs ml-2" style={{ color: 'var(--text-muted)' }}>({data.count})</span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--border-color)' }}>
                      <div
                        className={`h-full bg-gradient-to-r ${colors[method] || colors.cash} rounded-full`}
                        style={{ width: `${(data.total / maxTotal) * 100}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Customer Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Customer Insights</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)' }}>
              <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Total Customers</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{customers.length}</p>
            </div>
            <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)' }}>
              <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Avg. Spend</p>
              <p className="text-2xl font-bold text-stingg-teal">KES {avgCustomerSpend.toFixed(2)}</p>
            </div>
            <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)' }}>
              <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Total Points</p>
              <p className="text-2xl font-bold text-stingg-gold">
                {customers.reduce((sum, c) => sum + c.points, 0)}
              </p>
            </div>
            <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)' }}>
              <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Top Customer</p>
              <p className="text-lg font-bold text-stingg-green truncate">
                {customers.length > 0
                  ? [...customers].sort((a, b) => b.totalSpent - a.totalSpent)[0]?.name || '-'
                  : '-'}
              </p>
            </div>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Low Stock Alert</h3>
          {lowStockProducts.length === 0 ? (
            <div className="h-48 flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
              <p>All products are well stocked</p>
            </div>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.slice(0, 5).map((product) => (
                <div key={product.id} className="flex items-center justify-between p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <div>
                    <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{product.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{product.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-red-400 font-bold">{product.stock}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>remaining</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Discount Summary */}
      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Discount Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)' }}>
            <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Total Discounts Given</p>
            <p className="text-2xl font-bold text-stingg-gold">KES {totalDiscounts.toFixed(2)}</p>
          </div>
          <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)' }}>
            <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Transactions with Discounts</p>
            <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {transactions.filter((t) => t.discount > 0).length}
            </p>
          </div>
          <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)' }}>
            <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Avg. Discount per Transaction</p>
            <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              KES {transactions.length > 0 ? (totalDiscounts / transactions.length).toFixed(2) : '0.00'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
