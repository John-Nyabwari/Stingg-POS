import { useTheme } from '../context/ThemeContext'
import { useStore } from '../store/useStore'
import { Sun, Moon, Monitor, Bell, Database, Trash2, Download, User, LogOut } from 'lucide-react'

interface SettingsProps {
  onLogout?: () => void
  currentUser?: string | null
}

export function Settings({ onLogout, currentUser }: SettingsProps) {
  const { theme, toggleTheme } = useTheme()
  const { transactions, products, customers, clearAllData } = useStore()

  const handleExportData = () => {
    const data = {
      products,
      customers,
      transactions,
      exportDate: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `stingg-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      clearAllData()
    }
  }

  return (
    <div className="p-6 h-screen overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          Settings
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Customize your POS experience</p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Appearance */}
        <div className="glass rounded-xl p-6">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Monitor size={20} className="text-stingg-teal" />
            Appearance
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Theme</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Select your preferred theme</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={theme === 'light' ? toggleTheme : undefined}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                    theme === 'dark'
                      ? 'bg-stingg-teal text-black'
                      : 'hover:opacity-80'
                  }`}
                  style={theme !== 'dark' ? { background: 'var(--glass-bg)', color: 'var(--text-secondary)' } : {}}
                >
                  <Moon size={16} />
                  Dark
                </button>
                <button
                  onClick={theme === 'dark' ? toggleTheme : undefined}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                    theme === 'light'
                      ? 'bg-stingg-teal text-black'
                      : 'hover:opacity-80'
                  }`}
                  style={theme !== 'light' ? { background: 'var(--glass-bg)', color: 'var(--text-secondary)' } : {}}
                >
                  <Sun size={16} />
                  Light
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="glass rounded-xl p-6">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Bell size={20} className="text-stingg-gold" />
            Notifications
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Low Stock Alerts</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Get notified when products are running low</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-stingg-teal" style={{ background: theme === 'light' ? '#ccc' : 'rgba(255,255,255,0.1)' }}></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Transaction Sounds</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Play sound when transaction completes</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-stingg-teal" style={{ background: theme === 'light' ? '#ccc' : 'rgba(255,255,255,0.1)' }}></div>
              </label>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="glass rounded-xl p-6">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Database size={20} className="text-stingg-gold" />
            Data Management
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Export Data</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Download all your data as JSON backup</p>
              </div>
              <button
                onClick={handleExportData}
                className="px-4 py-2 rounded-lg bg-stingg-teal/20 text-stingg-teal flex items-center gap-2 hover:bg-stingg-teal/30 transition-all"
              >
                <Download size={16} />
                Export
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Clear All Data</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Remove all products, customers, and transactions</p>
              </div>
              <button
                onClick={handleClearData}
                className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 flex items-center gap-2 hover:bg-red-500/30 transition-all"
              >
                <Trash2 size={16} />
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="glass rounded-xl p-6">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <User size={20} className="text-stingg-teal" />
            About
          </h2>

          <div className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <p><span style={{ color: 'var(--text-muted)' }}>Version:</span> 1.0.0</p>
            <p><span style={{ color: 'var(--text-muted)' }}>Products:</span> {products.length}</p>
            <p><span style={{ color: 'var(--text-muted)' }}>Customers:</span> {customers.length}</p>
            <p><span style={{ color: 'var(--text-muted)' }}>Transactions:</span> {transactions.length}</p>
          </div>
        </div>

        {/* Account */}
        <div className="glass rounded-xl p-6">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <User size={20} className="text-stingg-teal" />
            Account
          </h2>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Logged in as</p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{currentUser || 'Admin'}</p>
            </div>
            <button
              onClick={onLogout}
              className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 flex items-center gap-2 hover:bg-red-500/30 transition-all"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
