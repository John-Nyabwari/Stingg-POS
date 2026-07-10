import { useStore } from '../store/useStore'
import { ShoppingCart, Package, Store, MapPin, Phone, Clock, FileText, Users } from 'lucide-react'

export function Dashboard() {
  const { transactions, products, customers, userName } = useStore()

  const totalTransactions = transactions.length
  const totalProducts = products.length
  const totalCustomers = customers.length
  const todaysTransactions = transactions.filter(
    (t) => new Date(t.timestamp).toDateString() === new Date().toDateString()
  ).length

  const stats = [
    { label: "Today's Transactions", value: todaysTransactions.toString(), icon: FileText, color: '#54e98d' },
    { label: 'Total Transactions', value: totalTransactions.toString(), icon: ShoppingCart, color: '#6bc4ca' },
    { label: 'Products in Stock', value: totalProducts.toString(), icon: Package, color: '#ffd000' },
    { label: 'Registered Customers', value: totalCustomers.toString(), icon: Users, color: '#6bc4ca' },
  ]

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="p-6 h-screen overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          {getGreeting()}, <span className="text-stingg-teal">{userName}</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Here's your dashboard overview for today.</p>
      </div>

      {/* Business Profile */}
      <div className="glass rounded-xl overflow-hidden mb-8">
        <div className="relative h-48 bg-gradient-to-r from-stingg-teal/20 to-stingg-green/20">
          <img
            src="https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=1200&h=400&fit=crop"
            alt="Supermarket"
            className="w-full h-full object-cover opacity-60"
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <div className="absolute bottom-4 left-6 right-6">
            <div className="flex items-center gap-3">
              <img src="/stingg-logo.svg" alt="Stingg" className="h-12" />
              <div>
                <h2 className="text-2xl font-bold text-white">Stingg Supermarket</h2>
                <p className="text-white/70 text-sm">Your trusted neighborhood store</p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-stingg-teal/10 flex items-center justify-center">
              <MapPin size={18} className="text-stingg-teal" />
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Address</p>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Moi Avenue, Nairobi</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-stingg-green/10 flex items-center justify-center">
              <Phone size={18} className="text-stingg-green" />
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Contact</p>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>+254 700 123456</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-stingg-gold/10 flex items-center justify-center">
              <Clock size={18} className="text-stingg-gold" />
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Hours</p>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>7:00 AM – 10:00 PM</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <FileText size={18} className="text-purple-400" />
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>KRA PIN</p>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>A001234567B</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="glass rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${stat.color}15` }}>
                <stat.icon style={{ color: stat.color }} size={24} />
              </div>
            </div>
            <h3 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{stat.value}</h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Recent Activity</h3>
        {transactions.length === 0 ? (
          <div className="h-32 flex items-center justify-center" style={{ color: 'var(--text-secondary)' }}>
            <p>No recent activity</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm" style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                  <th className="pb-3 font-medium">ID</th>
                  <th className="pb-3 font-medium">Items</th>
                  <th className="pb-3 font-medium">Payment</th>
                  <th className="pb-3 font-medium">Cashier</th>
                  <th className="pb-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(-5).reverse().map((t) => (
                  <tr key={t.id} className="text-sm" style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td className="py-3 font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>{t.id.slice(0, 8).toUpperCase()}</td>
                    <td className="py-3" style={{ color: 'var(--text-primary)' }}>{t.items.length} items</td>
                    <td className="py-3">
                      <span className="px-2 py-1 rounded-lg capitalize text-xs" style={{ backgroundColor: 'var(--glass-bg)', color: 'var(--text-secondary)' }}>
                        {t.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3" style={{ color: 'var(--text-primary)' }}>{t.cashierName}</td>
                    <td className="py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {new Date(t.timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
