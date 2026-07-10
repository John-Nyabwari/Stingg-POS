import { useState, useRef, useEffect } from 'react'
import { useStore } from '../store/useStore'
import { Send, MessageSquare, Clock, CheckCheck, User, ChevronDown } from 'lucide-react'

interface Message {
  id: string
  from: 'teller' | 'admin'
  fromName: string
  text: string
  timestamp: Date
  read: boolean
  category: 'general' | 'stock' | 'pricing' | 'customer' | 'urgent'
}

const categoryLabels: Record<string, { label: string; color: string }> = {
  general: { label: 'General', color: '#6bc4ca' },
  stock: { label: 'Stock', color: '#54e98d' },
  pricing: { label: 'Pricing', color: '#ffd000' },
  customer: { label: 'Customer', color: '#a78bfa' },
  urgent: { label: 'Urgent', color: '#ef4444' },
}

const sampleMessages: Message[] = [
  {
    id: '1',
    from: 'admin',
    fromName: 'Admin',
    text: 'Welcome to the inquiry system. Use this to communicate with management. You can ask about stock, pricing, customer issues, or anything else.',
    timestamp: new Date(Date.now() - 86400000),
    read: true,
    category: 'general',
  },
]

const adminResponses: Record<string, string[]> = {
  stock: [
    'I will check the stock levels and get back to you.',
    'Stock has been updated. Please verify on your next scan.',
    'The shipment is expected tomorrow morning.',
  ],
  pricing: [
    'I will review the pricing and confirm shortly.',
    'Price change approved. It will reflect in the system soon.',
    'Please hold on pricing queries until I verify with the supplier.',
  ],
  customer: [
    'Noted. Please handle the customer with care and I will follow up.',
    'Issue escalated. A manager will visit the store today.',
    'Customer concern has been logged and will be addressed.',
  ],
  urgent: [
    'Urgent issue received. I am looking into it now.',
    'Acknowledged. Please take the necessary steps while I investigate.',
    'This has been escalated to senior management.',
  ],
  general: [
    'Thank you for your message. I will respond shortly.',
    'Noted. Is there anything else you need?',
    'Message received. I will follow up during the next check-in.',
  ],
}

export function Inquiry() {
  const { userName } = useStore()
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('stingg-inquiries')
    if (saved) {
      try {
        return JSON.parse(saved).map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
      } catch {
        return sampleMessages
      }
    }
    return sampleMessages
  })
  const [newMessage, setNewMessage] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<Message['category']>('general')
  const [showCategoryPicker, setShowCategoryPicker] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    localStorage.setItem('stingg-inquiries', JSON.stringify(messages))
  }, [messages])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!newMessage.trim()) return

    const tellerMsg: Message = {
      id: Date.now().toString(),
      from: 'teller',
      fromName: userName,
      text: newMessage.trim(),
      timestamp: new Date(),
      read: true,
      category: selectedCategory,
    }

    setMessages((prev) => [...prev, tellerMsg])
    setNewMessage('')

    // Simulate admin response after a short delay
    setTimeout(() => {
      const responses = adminResponses[selectedCategory] || adminResponses.general
      const adminMsg: Message = {
        id: (Date.now() + 1).toString(),
        from: 'admin',
        fromName: 'Admin',
        text: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date(),
        read: false,
        category: selectedCategory,
      }
      setMessages((prev) => [...prev, adminMsg])
    }, 1500 + Math.random() * 2000)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const unreadCount = messages.filter((m) => m.from === 'admin' && !m.read).length

  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    return date.toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })
  }

  return (
    <div className="h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between shrink-0" style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-stingg-teal/10 flex items-center justify-center">
            <MessageSquare size={20} className="text-stingg-teal" />
          </div>
          <div>
            <h1 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Inquiries</h1>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Communicate with management</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <span className="px-2 py-1 rounded-full text-xs font-bold bg-stingg-teal text-black">{unreadCount} new</span>
          )}
          <div className="w-9 h-9 rounded-full bg-stingg-green/20 flex items-center justify-center">
            <User size={16} className="text-stingg-green" />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center" style={{ color: 'var(--text-muted)' }}>
            <MessageSquare size={48} className="mb-4 opacity-30" />
            <p className="text-lg">No messages yet</p>
            <p className="text-sm mt-1">Send a message to admin to get started</p>
          </div>
        )}

        {messages.map((msg) => {
          const isTeller = msg.from === 'teller'
          const cat = categoryLabels[msg.category] || categoryLabels.general
          return (
            <div key={msg.id} className={`flex ${isTeller ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-lg ${isTeller ? 'order-2' : ''}`}>
                {/* Sender */}
                <div className={`flex items-center gap-2 mb-1 ${isTeller ? 'justify-end' : ''}`}>
                  <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    {isTeller ? userName : 'Admin'}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: `${cat.color}20`, color: cat.color }}>
                    {cat.label}
                  </span>
                </div>

                {/* Bubble */}
                <div
                  className={`rounded-2xl px-4 py-3 ${
                    isTeller
                      ? 'bg-stingg-teal text-black rounded-br-md'
                      : 'rounded-bl-md'
                  }`}
                  style={!isTeller ? { background: 'var(--glass-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' } : {}}
                >
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>

                {/* Timestamp */}
                <div className={`flex items-center gap-1 mt-1 ${isTeller ? 'justify-end' : ''}`}>
                  <Clock size={10} style={{ color: 'var(--text-muted)' }} />
                  <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{formatTime(msg.timestamp)}</span>
                  {isTeller && <CheckCheck size={10} className="text-stingg-teal" />}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 shrink-0" style={{ borderTop: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
        {/* Category Picker */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Category:</span>
          <div className="relative">
            <button
              onClick={() => setShowCategoryPicker(!showCategoryPicker)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{ background: `${categoryLabels[selectedCategory].color}20`, color: categoryLabels[selectedCategory].color }}
            >
              {categoryLabels[selectedCategory].label}
              <ChevronDown size={12} />
            </button>
            {showCategoryPicker && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowCategoryPicker(false)} />
                <div className="absolute bottom-full mb-2 left-0 rounded-xl overflow-hidden z-50" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                  {Object.entries(categoryLabels).map(([key, { label, color }]) => (
                    <button
                      key={key}
                      onClick={() => { setSelectedCategory(key as Message['category']); setShowCategoryPicker(false) }}
                      className="w-full px-4 py-2.5 text-left text-xs font-medium flex items-center gap-2 hover:bg-white/5 transition-all"
                      style={{ color }}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Message Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message to admin..."
            className="flex-1 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-stingg-teal/50"
            style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
          />
          <button
            onClick={handleSend}
            disabled={!newMessage.trim()}
            className="px-5 py-3 rounded-xl bg-stingg-teal text-black font-medium flex items-center gap-2 hover:bg-stingg-teal/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
