import { useState } from 'react'
import { useStore } from '../store/useStore'
import { Customer } from '../types'
import { Search, Plus, Edit2, Trash2, Star, CreditCard, X, UserPlus, AlertTriangle } from 'lucide-react'

export function Customers() {
  const { customers, addCustomer, updateCustomer, deleteCustomer } = useStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    cardNumber: '',
    points: '0',
  })

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.cardNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery)
  )

  const handleSubmit = () => {
    if (editingCustomer) {
      updateCustomer(editingCustomer.id, {
        name: formData.name,
        phone: formData.phone,
        cardNumber: formData.cardNumber,
        points: parseInt(formData.points) || 0,
      })
    } else {
      addCustomer({
        name: formData.name,
        phone: formData.phone,
        cardNumber: formData.cardNumber,
        points: parseInt(formData.points) || 0,
        totalSpent: 0,
        visits: 0,
      })
    }
    resetForm()
  }

  const resetForm = () => {
    setFormData({ name: '', phone: '', cardNumber: '', points: '0' })
    setEditingCustomer(null)
    setShowAddModal(false)
  }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setFormData({
      name: customer.name,
      phone: customer.phone,
      cardNumber: customer.cardNumber,
      points: customer.points.toString(),
    })
    setShowAddModal(true)
  }

  const handleDelete = () => {
    if (deletingCustomer) {
      deleteCustomer(deletingCustomer.id)
      setDeletingCustomer(null)
    }
  }

  const sortedCustomers = [...filteredCustomers].sort((a, b) => b.points - a.points)

  return (
    <div className="p-6 h-screen overflow-y-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            Customer <span className="text-stingg-teal">Management</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>{customers.length} registered customers</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-3 rounded-xl bg-stingg-teal text-black font-medium flex items-center gap-2 hover:bg-stingg-teal/90 transition-all"
        >
          <UserPlus size={18} />
          Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2" size={20} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search customers by name, card, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-stingg-teal/50 transition-colors"
            style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
          />
        </div>
      </div>

      {/* Customer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedCustomers.map((customer) => (
          <div key={customer.id} className="glass rounded-xl p-6 hover:border-stingg-teal/30 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-stingg-teal to-stingg-green flex items-center justify-center text-black font-bold text-lg">
                  {customer.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{customer.name}</h3>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{customer.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleEdit(customer)}
                  className="p-2 rounded-lg hover:text-stingg-teal hover:bg-stingg-teal/10 transition-all"
                  style={{ background: 'var(--glass-bg)', color: 'var(--text-muted)' }}
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => setDeletingCustomer(customer)}
                  className="p-2 rounded-lg hover:text-red-400 hover:bg-red-400/10 transition-all"
                  style={{ background: 'var(--glass-bg)', color: 'var(--text-muted)' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg bg-stingg-gold/10">
              <CreditCard size={16} className="text-stingg-gold" />
              <span className="text-stingg-gold font-mono text-sm">{customer.cardNumber}</span>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-stingg-gold mb-1">
                  <Star size={14} />
                  <span className="font-bold">{customer.points}</span>
                </div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Points</p>
              </div>
              <div className="text-center">
                <p className="text-stingg-teal font-bold mb-1">KES {customer.totalSpent.toFixed(0)}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Spent</p>
              </div>
              <div className="text-center">
                <p className="text-stingg-green font-bold mb-1">{customer.visits}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Visits</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="glass-dark rounded-2xl p-6 w-full max-w-md slide-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {editingCustomer ? 'Edit Customer' : 'Add Customer'}
              </h3>
              <button onClick={resetForm} style={{ color: 'var(--text-muted)' }} className="hover:text-stingg-teal">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                  placeholder="Enter customer name"
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                  placeholder="+1 234 567 890"
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Card Number</label>
                <input
                  type="text"
                  value={formData.cardNumber}
                  onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 font-mono focus:outline-none focus:border-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                  placeholder="CARD001"
                />
              </div>

              {!editingCustomer && (
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Initial Points</label>
                  <input
                    type="number"
                    value={formData.points}
                    onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                    className="w-full rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
                    style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                    placeholder="0"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={resetForm}
                className="flex-1 py-3 rounded-xl font-medium transition-all"
                style={{ background: 'var(--glass-bg)', color: 'var(--text-primary)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!formData.name || !formData.cardNumber}
                className="flex-1 py-3 rounded-xl bg-stingg-teal text-black font-medium hover:bg-stingg-teal/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {editingCustomer ? 'Update Customer' : 'Add Customer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingCustomer && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="glass-dark rounded-2xl p-6 w-full max-w-md slide-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                <AlertTriangle size={24} className="text-red-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Delete Customer</h3>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>This action cannot be undone</p>
              </div>
            </div>

            <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--glass-bg)' }}>
              <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>You are about to delete:</p>
              <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{deletingCustomer.name}</p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Card: {deletingCustomer.cardNumber}</p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Points: {deletingCustomer.points}</p>
            </div>

            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              All customer details, points balance, and transaction history association will be revoked.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setDeletingCustomer(null)}
                className="flex-1 py-3 rounded-xl font-medium transition-all"
                style={{ background: 'var(--glass-bg)', color: 'var(--text-primary)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white font-medium hover:bg-red-600 transition-all"
              >
                Delete Customer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
