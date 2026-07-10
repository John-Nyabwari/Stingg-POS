import { ReactNode, useState } from 'react'
import { View } from '../types'
import { useStore } from '../store/useStore'
import { useTheme } from '../context/ThemeContext'
import { ShoppingCart, LayoutDashboard, Package, Users, Settings, Sun, Moon, User, ChevronDown, LogOut, Bell, MessageSquare } from 'lucide-react'

const navItems: { view: View; icon: ReactNode; label: string }[] = [
  { view: 'pos', icon: <ShoppingCart size={20} />, label: 'POS' },
  { view: 'admin', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { view: 'inventory', icon: <Package size={20} />, label: 'Inventory' },
  { view: 'customers', icon: <Users size={20} />, label: 'Customers' },
  { view: 'inquiry', icon: <MessageSquare size={20} />, label: 'Inquiries' },
  { view: 'settings', icon: <Settings size={20} />, label: 'Settings' },
]

interface LayoutProps {
  children: ReactNode
  onLogout?: () => void
}

export function Layout({ children, onLogout }: LayoutProps) {
  const { view, setView, userName } = useStore()
  const { theme, toggleTheme } = useTheme()
  const [showProfile, setShowProfile] = useState(false)

  const employeeNumber = 'EMP-001'
  const role = 'Teller'

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      {/* Top Bar */}
      <header className="h-14 flex items-center justify-between px-6 shrink-0" style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
        {/* Left: Logo + Business Name */}
        <div className="flex items-center gap-3">
          <img src="/stingg-logo.svg" alt="Stingg" className="h-7" />
          <div>
            <p className="font-semibold text-sm leading-tight" style={{ color: 'var(--text-primary)' }}>Stingg Supermarket</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Point of Sale System</p>
          </div>
        </div>

        {/* Right: Theme + Notifications + Profile */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:bg-white/10"
            style={{ color: 'var(--text-secondary)' }}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:bg-white/10 relative"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Bell size={16} />
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-stingg-gold text-[8px] font-bold flex items-center justify-center text-black">0</span>
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all hover:bg-white/10"
              style={{ color: 'var(--text-primary)' }}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-stingg-teal to-stingg-green flex items-center justify-center text-black font-bold text-xs">
                {userName?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-sm font-medium leading-tight">{userName}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{role}</p>
              </div>
              <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
            </button>

            {showProfile && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowProfile(false)} />
                <div className="absolute right-0 top-full mt-2 w-64 rounded-xl overflow-hidden z-50 slide-in" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                  {/* Profile Header */}
                  <div className="p-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-stingg-teal to-stingg-green flex items-center justify-center text-black font-bold text-lg">
                        {userName?.charAt(0).toUpperCase() || 'A'}
                      </div>
                      <div>
                        <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{userName}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{role}</p>
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-3 space-y-1">
                    <div className="px-3 py-2 rounded-lg" style={{ background: 'var(--glass-bg)' }}>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Employee Number</p>
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{employeeNumber}</p>
                    </div>
                    <div className="px-3 py-2 rounded-lg" style={{ background: 'var(--glass-bg)' }}>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Role</p>
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{role}</p>
                    </div>
                    <div className="px-3 py-2 rounded-lg" style={{ background: 'var(--glass-bg)' }}>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Status</p>
                      <p className="text-sm font-medium text-stingg-green">Active</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="p-3 space-y-1" style={{ borderTop: '1px solid var(--border-color)' }}>
                    <button
                      onClick={() => { setView('profile'); setShowProfile(false) }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all hover:bg-white/5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <User size={16} />
                      My Profile
                    </button>
                    <button
                      onClick={() => { onLogout?.(); setShowProfile(false) }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all hover:bg-red-500/10 text-red-400"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Body: Sidebar + Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-20 flex flex-col items-center py-4 gap-2 shrink-0" style={{ background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-color)' }}>
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-200 ${
                view === item.view
                  ? 'bg-stingg-teal/20 text-stingg-teal glow-teal'
                  : 'hover:bg-white/5'
              }`}
              style={{ color: view === item.view ? '#6bc4ca' : 'var(--text-secondary)' }}
              title={item.label}
            >
              {item.icon}
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  )
}
