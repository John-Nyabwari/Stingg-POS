import { useState, useEffect } from 'react'
import { useStore } from './store/useStore'
import { Layout } from './components/Layout'
import { POS } from './components/POS'
import { Dashboard } from './components/Dashboard'
import { Inventory } from './components/Inventory'
import { Customers } from './components/Customers'
import { Settings } from './components/Settings'
import { Inquiry } from './components/Inquiry'
import { Profile } from './components/Profile'
import { Login } from './components/Login'

function App() {
  const { view, setView, setUserName, loadProducts, loadCustomers, loadTransactions } = useStore()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentUser, setCurrentUser] = useState<string | null>(null)

  useEffect(() => {
    const savedLogin = localStorage.getItem('stingg-logged-in')
    const savedUser = localStorage.getItem('stingg-user')
    if (savedLogin === 'true' && savedUser) {
      setIsLoggedIn(true)
      setCurrentUser(savedUser)
      // Load data from API
      loadProducts()
      loadCustomers()
      loadTransactions()
    }
  }, [])

  const handleLogin = (username: string) => {
    setIsLoggedIn(true)
    setCurrentUser(username)
    setUserName(username)
    localStorage.setItem('stingg-logged-in', 'true')
    localStorage.setItem('stingg-user', username)
    setView('admin')
    // Load data from API
    loadProducts()
    loadCustomers()
    loadTransactions()
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setCurrentUser(null)
    localStorage.removeItem('stingg-logged-in')
    localStorage.removeItem('stingg-user')
  }

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />
  }

  const renderView = () => {
    switch (view) {
      case 'pos':
        return <POS />
      case 'admin':
        return <Dashboard />
      case 'inventory':
        return <Inventory />
      case 'customers':
        return <Customers />
      case 'inquiry':
        return <Inquiry />
      case 'profile':
        return <Profile />
      case 'settings':
        return <Settings onLogout={handleLogout} currentUser={currentUser} />
      default:
        return <Dashboard />
    }
  }

  return (
    <Layout onLogout={handleLogout}>
      {renderView()}
    </Layout>
  )
}

export default App
