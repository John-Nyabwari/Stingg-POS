import { useState, useRef, useEffect } from 'react'
import { useStore } from '../store/useStore'
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, Star, Tag, X, UserPlus, Smartphone, CheckCircle, ArrowRight, ScanBarcode, ShoppingCart, Loader2 } from 'lucide-react'
import { Transaction, PaymentMethod } from '../types'
import { mpesaApi } from '../services/api'

export function POS() {
  const {
    products, cart, selectedCustomer,
    addToCart, removeFromCart, updateCartQuantity, applyDiscount, clearCart,
    setSelectedCustomer, getCustomerByCard, processTransaction,
  } = useStore()

  const [searchInput, setSearchInput] = useState('')
  const [searchResults, setSearchResults] = useState<typeof products>([])
  const [showCustomerSearch, setShowCustomerSearch] = useState(false)
  const [cardInput, setCardInput] = useState('')
  const [discountProductId, setDiscountProductId] = useState<string | null>(null)
  const [discountValue, setDiscountValue] = useState('')
  const [scanFeedback, setScanFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Checkout states
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'payment' | 'processing' | 'done'>('cart')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null)
  const [cashReceived, setCashReceived] = useState('')
  const [mpesaNumber, setMpesaNumber] = useState('')
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null)

  // Keep input focused
  useEffect(() => {
    if (checkoutStep === 'cart' && inputRef.current) {
      inputRef.current.focus()
    }
  }, [checkoutStep, cart])

  // Refocus input when clicking on empty areas
  const handleContainerClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    if (target.tagName !== 'INPUT' && target.tagName !== 'BUTTON' && !target.closest('button') && !target.closest('input')) {
      inputRef.current?.focus()
    }
  }

  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )
  const totalDiscount = cart.reduce(
    (sum, item) => sum + (item.product.price * item.quantity * item.discount) / 100,
    0
  )
  const total = subtotal - totalDiscount
  const change = cashReceived ? Math.max(0, parseFloat(cashReceived) - total) : 0
  const cashValid = cashReceived !== '' && parseFloat(cashReceived) >= total

  // Search as user types
  const handleInputChange = (value: string) => {
    setSearchInput(value)
    if (value.trim() === '') {
      setSearchResults([])
      return
    }
    const q = value.toLowerCase()
    const results = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    )
    setSearchResults(results.slice(0, 12))
  }

  // Enter key — try barcode match
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const trimmed = searchInput.trim()
      if (!trimmed) return
      const product = products.find(
        (p) => p.barcode === trimmed || p.barcode === trimmed.toUpperCase()
      )
      if (product) {
        if (product.stock > 0) {
          addToCart(product)
          setScanFeedback({ type: 'success', message: `${product.name} added` })
        } else {
          setScanFeedback({ type: 'error', message: `${product.name} is out of stock` })
        }
        setSearchInput('')
        setSearchResults([])
      }
      setTimeout(() => setScanFeedback(null), 2000)
    }
  }

  const handleAddFromSearch = (product: typeof products[0]) => {
    if (product.stock > 0) {
      addToCart(product)
      setScanFeedback({ type: 'success', message: `${product.name} added` })
    } else {
      setScanFeedback({ type: 'error', message: `${product.name} is out of stock` })
    }
    setSearchInput('')
    setSearchResults([])
    setTimeout(() => setScanFeedback(null), 2000)
  }

  const handleCardLookup = () => {
    const customer = getCustomerByCard(cardInput)
    if (customer) {
      setSelectedCustomer(customer)
      setShowCustomerSearch(false)
      setCardInput('')
    }
  }

  const handleApplyDiscount = () => {
    if (discountProductId && discountValue) {
      applyDiscount(discountProductId, parseFloat(discountValue))
      setDiscountProductId(null)
      setDiscountValue('')
    }
  }

  const handleSelectPayment = (method: PaymentMethod) => {
    setPaymentMethod(method)
    setCheckoutStep('payment')
    setCashReceived('')
    setMpesaNumber('')
  }

  const [mpesaLoading, setMpesaLoading] = useState(false)
  const [mpesaError, setMpesaError] = useState('')

  const handleCompletePayment = async () => {
    if (!paymentMethod) return
    if (paymentMethod === 'cash' && !cashValid) return
    if (paymentMethod === 'mpesa' && !mpesaNumber) return

    // M-Pesa STK Push
    if (paymentMethod === 'mpesa') {
      setMpesaLoading(true)
      setMpesaError('')
      try {
        const result = await mpesaApi.stkPush(
          mpesaNumber,
          total,
          `STINGG-${Date.now()}`
        )

        if (result.ResponseCode === '0') {
          setCheckoutStep('processing')
          // For sandbox, simulate success after delay
          setTimeout(async () => {
            const transaction = await processTransaction('mpesa', {
              customerId: selectedCustomer?.id,
              mpesaNumber: mpesaNumber,
            })
            if (transaction) {
              setLastTransaction(transaction)
              setCheckoutStep('done')
              setTimeout(() => printReceipt(transaction), 500)
            }
            setMpesaLoading(false)
          }, 3000)
        } else {
          setMpesaError(result.ResponseDescription || 'STK push failed. Try again.')
          setMpesaLoading(false)
        }
      } catch (error: any) {
        setMpesaError(error.message || 'Failed to initiate M-Pesa payment')
        setMpesaLoading(false)
      }
      return
    }

    // Cash/Card/Points - instant processing
    setCheckoutStep('processing')

    setTimeout(async () => {
      const transaction = await processTransaction(paymentMethod, {
        customerId: selectedCustomer?.id,
        cashReceived: paymentMethod === 'cash' ? parseFloat(cashReceived) : undefined,
      })

      if (transaction) {
        setLastTransaction(transaction)
        setCheckoutStep('done')
        setTimeout(() => printReceipt(transaction), 500)
      }
    }, 1500)
  }

  const printReceipt = (transaction: Transaction) => {
    const printWindow = window.open('', '_blank', 'width=300,height=600')
    if (!printWindow) return

    const itemsHtml = transaction.items.map((item) => {
      const itemTotal = item.product.price * item.quantity * (1 - item.discount / 100)
      return `
        <div style="display:flex;justify-content:space-between;margin:4px 0;">
          <div style="flex:1;"><div style="font-size:11px;">${item.product.name}</div>
          <div style="font-size:10px;color:#666;">${item.quantity} x KES ${item.product.price.toFixed(2)}${item.discount > 0 ? ` (${item.discount}% off)` : ''}</div></div>
          <div style="font-weight:600;font-size:11px;">KES ${itemTotal.toFixed(2)}</div>
        </div>`
    }).join('')

    let paymentDetails = ''
    if (transaction.paymentMethod === 'cash') {
      paymentDetails = `<div style="border-top:1px dashed #ccc;padding-top:8px;margin-top:8px;"><div style="display:flex;justify-content:space-between;font-size:11px;"><span>Cash Received:</span><span>KES ${transaction.cashReceived?.toFixed(2)}</span></div><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:bold;"><span>Change:</span><span>KES ${transaction.change?.toFixed(2)}</span></div></div>`
    } else if (transaction.paymentMethod === 'mpesa') {
      paymentDetails = `<div style="border-top:1px dashed #ccc;padding-top:8px;margin-top:8px;"><div style="display:flex;justify-content:space-between;font-size:11px;"><span>M-Pesa:</span><span>${transaction.mpesaNumber}</span></div></div>`
    }

    printWindow.document.write(`<html><head><title>Receipt</title><style>body{font-family:'Courier New',monospace;padding:15px;max-width:280px;margin:0 auto;}.header{text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:10px;}.store-name{font-size:20px;font-weight:bold;}.footer{text-align:center;border-top:2px solid #000;padding-top:10px;margin-top:10px;font-size:10px;color:#666;}</style></head><body>
      <div class="header"><div class="store-name">STINGG MARKET</div><div style="font-size:10px;color:#666;">P.O. Box 1234, Nairobi</div><div style="font-size:10px;color:#666;">PIN: A001234567B</div></div>
      <div style="font-size:10px;color:#666;margin-bottom:10px;"><div>Receipt: ${transaction.id.slice(0, 8).toUpperCase()}</div><div>Date: ${new Date(transaction.timestamp).toLocaleDateString('en-KE')}</div><div>Time: ${new Date(transaction.timestamp).toLocaleTimeString('en-KE')}</div><div>Cashier: ${transaction.cashierName}</div></div>
      <div style="border-top:1px dashed #ccc;padding-top:8px;">${itemsHtml}</div>
      <div style="border-top:2px solid #000;margin-top:10px;padding-top:8px;"><div style="display:flex;justify-content:space-between;font-size:11px;"><span>Subtotal:</span><span>KES ${transaction.subtotal.toFixed(2)}</span></div>${transaction.discount > 0 ? `<div style="display:flex;justify-content:space-between;font-size:11px;color:green;"><span>Discount:</span><span>-KES ${transaction.discount.toFixed(2)}</span></div>` : ''}<div style="display:flex;justify-content:space-between;font-size:14px;font-weight:bold;border-top:1px solid #000;padding-top:4px;margin-top:4px;"><span>TOTAL:</span><span>KES ${transaction.total.toFixed(2)}</span></div></div>
      <div style="border-top:1px dashed #ccc;padding-top:8px;margin-top:8px;font-size:11px;"><div style="display:flex;justify-content:space-between;"><span>Payment:</span><span style="text-transform:uppercase;font-weight:600;">${transaction.paymentMethod}</span></div></div>
      ${paymentDetails}
      ${selectedCustomer ? `<div style="border-top:1px dashed #ccc;padding-top:8px;margin-top:8px;font-size:11px;"><div style="display:flex;justify-content:space-between;"><span>Customer:</span><span>${selectedCustomer.name}</span></div><div style="display:flex;justify-content:space-between;"><span>Points:</span><span style="color:#ffd000;">+${transaction.pointsEarned}</span></div></div>` : ''}
      <div class="footer"><div>*** ASANTE KWA KUNUNUA ***</div><div style="margin-top:4px;">Thank you for shopping!</div></div>
    </body></html>`)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => printWindow.print(), 250)
  }

  const resetCheckout = () => {
    setCheckoutStep('cart')
    setPaymentMethod(null)
    setCashReceived('')
    setMpesaNumber('')
    setLastTransaction(null)
  }

  // PROCESSING
  if (checkoutStep === 'processing') {
    return (
      <div className="h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center">
          <div className="w-16 h-16 rounded-full border-4 border-stingg-teal border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Processing Payment...</p>
          <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
            {paymentMethod === 'cash' && 'Recording cash payment'}
            {paymentMethod === 'mpesa' && 'Waiting for M-Pesa confirmation'}
            {paymentMethod === 'card' && 'Processing card transaction'}
            {paymentMethod === 'points' && 'Deducting points'}
          </p>
        </div>
      </div>
    )
  }

  // DONE
  if (checkoutStep === 'done' && lastTransaction) {
    return (
      <div className="h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 rounded-full bg-stingg-green/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={40} className="text-stingg-green" />
          </div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Payment Complete!</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>Receipt printed automatically</p>
          <div className="glass rounded-xl p-4 mb-6 text-left">
            <div className="flex justify-between text-sm mb-2">
              <span style={{ color: 'var(--text-secondary)' }}>Total</span>
              <span className="font-bold text-stingg-gold">KES {lastTransaction.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span style={{ color: 'var(--text-secondary)' }}>Payment</span>
              <span className="capitalize" style={{ color: 'var(--text-primary)' }}>{lastTransaction.paymentMethod}</span>
            </div>
            {lastTransaction.paymentMethod === 'cash' && (
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>Change</span>
                <span className="font-bold text-stingg-green">KES {lastTransaction.change?.toFixed(2)}</span>
              </div>
            )}
            {lastTransaction.paymentMethod === 'mpesa' && (
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>M-Pesa</span>
                <span style={{ color: 'var(--text-primary)' }}>{lastTransaction.mpesaNumber}</span>
              </div>
            )}
          </div>
          <button onClick={resetCheckout}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-stingg-teal to-stingg-green text-black font-bold text-lg hover:opacity-90 transition-all">
            New Transaction
          </button>
        </div>
      </div>
    )
  }

  // PAYMENT
  if (checkoutStep === 'payment' && paymentMethod) {
    return (
      <div className="h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>
        <div className="flex-1 flex flex-col p-6 items-center justify-center">
          <div className="flex items-center gap-3 mb-8 w-full max-w-md">
            <button onClick={() => setCheckoutStep('cart')} className="p-2 rounded-lg hover:bg-white/10" style={{ color: 'var(--text-secondary)' }}>
              <ArrowRight size={20} style={{ transform: 'rotate(180deg)' }} />
            </button>
            <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {paymentMethod === 'cash' && 'Cash Payment'}
              {paymentMethod === 'mpesa' && 'M-Pesa Payment'}
              {paymentMethod === 'card' && 'Card Payment'}
              {paymentMethod === 'points' && 'Points Payment'}
            </h2>
          </div>

          <div className="glass rounded-2xl p-8 mb-8 w-full max-w-md text-center">
            <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Amount to Pay</p>
            <p className="text-5xl font-bold text-stingg-gold">KES {total.toFixed(2)}</p>
          </div>

          <div className="w-full max-w-md space-y-4">
            {paymentMethod === 'cash' && (
              <>
                <input type="number" value={cashReceived} onChange={(e) => setCashReceived(e.target.value)}
                  placeholder="Enter cash received"
                  className="w-full rounded-xl px-6 py-5 text-3xl font-bold focus:outline-none focus:ring-2 focus:ring-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} autoFocus />
                <div className="grid grid-cols-4 gap-2">
                  {[100, 200, 500, 1000].map((amt) => (
                    <button key={amt} onClick={() => setCashReceived(amt.toString())}
                      className="py-3 rounded-xl font-semibold hover:opacity-80"
                      style={{ background: 'var(--glass-bg)', color: 'var(--text-primary)' }}>{amt}</button>
                  ))}
                </div>
                <button onClick={() => setCashReceived(total.toFixed(2))}
                  className="w-full py-3 rounded-xl bg-stingg-teal/20 text-stingg-teal font-semibold hover:bg-stingg-teal/30">Exact Amount</button>
                {cashReceived && (
                  <div className={`rounded-xl p-5 text-center ${cashValid ? 'bg-stingg-green/20' : 'bg-red-500/20'}`}>
                    <p className="text-sm" style={{ color: cashValid ? '#54e98d' : '#ef4444' }}>{cashValid ? 'Change to return' : 'Insufficient amount'}</p>
                    <p className={`text-4xl font-bold ${cashValid ? 'text-stingg-green' : 'text-red-400'}`}>KES {change.toFixed(2)}</p>
                  </div>
                )}
              </>
            )}
            {paymentMethod === 'mpesa' && (
              <>
                <input type="tel" value={mpesaNumber} onChange={(e) => { setMpesaNumber(e.target.value); setMpesaError('') }}
                  placeholder="07XXXXXXXX or 254XXXXXXXXX"
                  className="w-full rounded-xl px-6 py-5 text-2xl focus:outline-none focus:ring-2 focus:ring-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  disabled={mpesaLoading} autoFocus />
                <div className="glass rounded-xl p-4">
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>M-Pesa STK Push to:</p>
                  <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{mpesaNumber || 'Not entered'}</p>
                  <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>Customer will receive an STK prompt on their phone</p>
                </div>
                {mpesaError && (
                  <div className="rounded-xl p-3 bg-red-500/20 text-red-400 text-sm flex items-center gap-2">
                    <X size={16} />
                    {mpesaError}
                  </div>
                )}
                {mpesaLoading && (
                  <div className="rounded-xl p-4 bg-stingg-teal/10 flex items-center gap-3">
                    <Loader2 size={20} className="text-stingg-teal animate-spin" />
                    <div>
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Sending STK Push...</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Waiting for customer to enter PIN</p>
                    </div>
                  </div>
                )}
              </>
            )}
            {paymentMethod === 'card' && (
              <div className="glass rounded-2xl p-8 text-center">
                <CreditCard size={64} className="mx-auto mb-4 text-stingg-gold" />
                <p className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Card Payment</p>
                <p style={{ color: 'var(--text-secondary)' }}>Insert, tap, or swipe card on terminal</p>
              </div>
            )}
            {paymentMethod === 'points' && selectedCustomer && (
              <div className="glass rounded-2xl p-8 text-center">
                <Star size={64} className="mx-auto mb-4 text-stingg-gold" />
                <p className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Points Payment</p>
                <p style={{ color: 'var(--text-secondary)' }}>{selectedCustomer.name} — {selectedCustomer.points} pts available</p>
                {selectedCustomer.points < Math.ceil(total) && <p className="text-sm mt-2 text-red-400">Insufficient points</p>}
              </div>
            )}
          </div>
        </div>

        <div className="p-6" style={{ borderTop: '1px solid var(--border-color)' }}>
          <button onClick={handleCompletePayment}
            disabled={mpesaLoading || (paymentMethod === 'cash' && !cashValid) || (paymentMethod === 'mpesa' && !mpesaNumber) || (paymentMethod === 'points' && (!selectedCustomer || selectedCustomer.points < Math.ceil(total)))}
            className="w-full py-5 rounded-xl bg-gradient-to-r from-stingg-teal to-stingg-green text-black font-bold text-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2">
            {mpesaLoading && <Loader2 size={20} className="animate-spin" />}
            {paymentMethod === 'cash' && `Complete — Return KES ${change.toFixed(2)}`}
            {paymentMethod === 'mpesa' && (mpesaLoading ? 'Sending STK Push...' : 'Send M-Pesa Prompt')}
            {paymentMethod === 'card' && 'Process Card Payment'}
            {paymentMethod === 'points' && 'Pay with Points'}
          </button>
        </div>
      </div>
    )
  }

  // CART (default)
  return (
    <div className="h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }} onClick={handleContainerClick}>
      {/* Top Bar */}
      <div className="p-4 flex items-center gap-3" style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
        {/* Search / Barcode Input */}
        <div className="flex-1 relative">
          <ScanBarcode className="absolute left-4 top-1/2 -translate-y-1/2" size={20} style={{ color: 'var(--text-muted)' }} />
          <input
            ref={inputRef}
            type="text"
            value={searchInput}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Scan barcode or search products..."
            className="w-full rounded-xl pl-12 pr-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-stingg-teal/50 transition-all"
            style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
          />
        </div>

        {/* Customer Button */}
        {selectedCustomer ? (
          <div
            className="px-4 py-3 rounded-xl flex items-center gap-2 shrink-0 bg-stingg-green/20 text-stingg-green border border-stingg-green/30"
          >
            <UserPlus size={18} />
            <span className="font-medium">{selectedCustomer.name}</span>
            <button
              onClick={() => setSelectedCustomer(null)}
              className="ml-1 w-6 h-6 rounded-full flex items-center justify-center hover:bg-red-500/20 text-stingg-green hover:text-red-400 transition-all"
              title="Remove customer"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowCustomerSearch(true)}
            className="px-4 py-3 rounded-xl flex items-center gap-2 transition-all shrink-0"
            style={{ background: 'var(--glass-bg)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
          >
            <UserPlus size={18} />
            Customer
          </button>
        )}
      </div>

      {/* Scan Feedback Toast */}
      {scanFeedback && (
        <div className={`mx-4 mt-3 px-4 py-3 rounded-xl flex items-center gap-2 fade-in ${
          scanFeedback.type === 'success' ? 'bg-stingg-green/20 text-stingg-green' : 'bg-red-500/20 text-red-400'
        }`}>
          {scanFeedback.type === 'success' ? <CheckCircle size={18} /> : <X size={18} />}
          <span className="font-medium">{scanFeedback.message}</span>
        </div>
      )}

      {/* Search Suggestions Dropdown */}
      {searchInput && searchResults.length > 0 && (
        <div className="mx-4 mt-2 rounded-xl overflow-hidden" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
          <div className="max-h-72 overflow-y-auto">
            {searchResults.map((product) => (
              <button
                key={product.id}
                onClick={() => handleAddFromSearch(product)}
                disabled={product.stock === 0}
                className="w-full px-4 py-3 text-left flex items-center gap-3 hover:opacity-80 disabled:opacity-40 transition-all"
                style={{ borderBottom: '1px solid var(--border-color)' }}
              >
                <div className="w-10 h-10 rounded-lg bg-stingg-teal/10 flex items-center justify-center flex-shrink-0">
                  <ShoppingCart className="text-stingg-teal" size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate" style={{ color: 'var(--text-primary)' }}>{product.name}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{product.barcode} • {product.category}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-stingg-gold font-bold">KES {product.price.toFixed(2)}</p>
                  <p className={`text-xs ${product.stock < 10 ? 'text-red-400' : 'text-stingg-green'}`}>{product.stock} in stock</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
      {searchInput && searchResults.length === 0 && (
        <div className="mx-4 mt-2 px-4 py-3 rounded-xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
          No products found for "{searchInput}"
        </div>
      )}

      {/* Cart Items - Full Page */}
      <div className="flex-1 overflow-y-auto p-4">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center" style={{ color: 'var(--text-muted)' }}>
            <ShoppingCart size={80} className="mb-4 opacity-20" />
            <p className="text-xl font-medium">No items in cart</p>
            <p className="text-sm mt-2">Scan a barcode or type to search</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {cart.map((item) => (
              <div key={item.product.id} className="glass rounded-xl p-4 fade-in">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{item.product.name}</h3>
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>KES {item.product.price.toFixed(2)} each</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{item.product.barcode}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.product.id)} className="text-red-400 hover:text-red-300 p-1">
                    <Trash2 size={16} />
                  </button>
                </div>
                {item.discount > 0 && (
                  <div className="flex items-center gap-1 text-stingg-green text-xs mb-2"><Tag size={12} /><span>{item.discount}% off</span></div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                      className="w-9 h-9 rounded-lg flex items-center justify-center hover:opacity-80"
                      style={{ background: 'var(--glass-bg)', color: 'var(--text-primary)' }}><Minus size={16} /></button>
                    <span className="w-8 text-center font-bold text-lg" style={{ color: 'var(--text-primary)' }}>{item.quantity}</span>
                    <button onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                      className="w-9 h-9 rounded-lg flex items-center justify-center hover:opacity-80"
                      style={{ background: 'var(--glass-bg)', color: 'var(--text-primary)' }}><Plus size={16} /></button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setDiscountProductId(item.product.id); setDiscountValue(item.discount.toString()) }}
                      className="text-stingg-gold/70 hover:text-stingg-gold"><Tag size={14} /></button>
                    <span className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                      KES {(item.product.price * item.quantity * (1 - item.discount / 100)).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Bar */}
      {cart.length > 0 && (
        <div className="p-4" style={{ borderTop: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
          <div className="flex items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Items: {cart.length}</p>
                  {totalDiscount > 0 && <p className="text-xs text-stingg-green">Discount: -KES {totalDiscount.toFixed(2)}</p>}
                </div>
                <div className="text-right">
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total</p>
                  <p className="text-3xl font-bold text-stingg-gold">KES {total.toFixed(2)}</p>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleSelectPayment('cash')}
                className="px-6 py-4 rounded-xl bg-stingg-green/20 text-stingg-green font-bold flex flex-col items-center gap-1 hover:bg-stingg-green/30 transition-all">
                <Banknote size={22} /><span className="text-xs">Cash</span>
              </button>
              <button onClick={() => handleSelectPayment('mpesa')}
                className="px-6 py-4 rounded-xl bg-stingg-teal/20 text-stingg-teal font-bold flex flex-col items-center gap-1 hover:bg-stingg-teal/30 transition-all">
                <Smartphone size={22} /><span className="text-xs">M-Pesa</span>
              </button>
              <button onClick={() => handleSelectPayment('card')}
                className="px-6 py-4 rounded-xl bg-stingg-gold/20 text-stingg-gold font-bold flex flex-col items-center gap-1 hover:bg-stingg-gold/30 transition-all">
                <CreditCard size={22} /><span className="text-xs">Card</span>
              </button>
              <button onClick={() => handleSelectPayment('points')} disabled={!selectedCustomer}
                className="px-6 py-4 rounded-xl bg-purple-500/20 text-purple-400 font-bold flex flex-col items-center gap-1 hover:bg-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
                <Star size={22} /><span className="text-xs">Points</span>
              </button>
            </div>
            <button onClick={clearCart} className="px-4 py-4 rounded-xl hover:text-red-400 transition-colors" style={{ color: 'var(--text-muted)' }}>
              <Trash2 size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Customer Modal */}
      {showCustomerSearch && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="glass-dark rounded-2xl p-6 w-full max-w-md slide-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Customer Lookup</h3>
              <button onClick={() => setShowCustomerSearch(false)} style={{ color: 'var(--text-muted)' }} className="hover:text-stingg-teal"><X size={24} /></button>
            </div>
            <div className="flex gap-2 mb-4">
              <input type="text" placeholder="Enter card number..." value={cardInput}
                onChange={(e) => setCardInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCardLookup()}
                className="flex-1 rounded-xl px-4 py-3 focus:outline-none"
                style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
              <button onClick={handleCardLookup} className="px-6 py-3 bg-stingg-teal rounded-xl text-black font-medium hover:bg-stingg-teal/90">Lookup</button>
            </div>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Try: CARD001, CARD002, or CARD003</p>
          </div>
        </div>
      )}

      {/* Discount Modal */}
      {discountProductId && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="glass-dark rounded-2xl p-6 w-full max-w-sm slide-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Apply Discount</h3>
              <button onClick={() => setDiscountProductId(null)} style={{ color: 'var(--text-muted)' }} className="hover:text-stingg-teal"><X size={24} /></button>
            </div>
            <div className="flex gap-2">
              <input type="number" placeholder="Discount %" value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)} min="0" max="100"
                className="flex-1 rounded-xl px-4 py-3 focus:outline-none"
                style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} />
              <button onClick={handleApplyDiscount} className="px-6 py-3 bg-stingg-gold rounded-xl text-black font-medium hover:bg-stingg-gold/90">Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
