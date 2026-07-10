import { Transaction, Customer } from '../types'
import { X, Printer } from 'lucide-react'

interface ReceiptProps {
  transaction: Transaction
  customer?: Customer | null
  onClose: () => void
}

export function Receipt({ transaction, customer, onClose }: ReceiptProps) {
  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden slide-in">
        {/* Receipt Header */}
        <div className="bg-gradient-to-r from-stingg-teal to-stingg-green p-6 text-center">
          <h2 className="text-2xl font-bold text-black">STINGG MARKET</h2>
          <p className="text-black/70 text-xs">P.O. Box 1234, Nairobi</p>
          <p className="text-black/70 text-xs">PIN: A001234567B</p>
        </div>

        {/* Receipt Content */}
        <div className="p-6 font-mono text-sm text-black">
          <div className="text-center mb-4 pb-4 border-b border-dashed border-gray-300">
            <p className="text-gray-500 text-xs">Receipt No.</p>
            <p className="font-bold">{transaction.id.slice(0, 8).toUpperCase()}</p>
            <p className="text-gray-500 text-xs mt-1">
              {new Date(transaction.timestamp).toLocaleDateString('en-KE')} {new Date(transaction.timestamp).toLocaleTimeString('en-KE')}
            </p>
            <p className="text-gray-500 text-xs">Cashier: {transaction.cashierName}</p>
          </div>

          {customer && (
            <div className="mb-4 pb-4 border-b border-dashed border-gray-300">
              <p className="text-gray-500 text-xs">Customer</p>
              <p className="font-semibold">{customer.name}</p>
              <p className="text-gray-500 text-xs">Card: {customer.cardNumber}</p>
            </div>
          )}

          {/* Items */}
          <div className="space-y-2 mb-4">
            {transaction.items.map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <div className="flex-1">
                  <p className="font-medium">{item.product.name}</p>
                  <p className="text-gray-500 text-xs">
                    {item.quantity} x KES {item.product.price.toFixed(2)}
                    {item.discount > 0 && ` (${item.discount}% off)`}
                  </p>
                </div>
                <p className="font-semibold">
                  KES {(item.product.price * item.quantity * (1 - item.discount / 100)).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="border-t border-dashed border-gray-300 pt-4 space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>KES {transaction.subtotal.toFixed(2)}</span>
            </div>
            {transaction.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-KES {transaction.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-300">
              <span>TOTAL</span>
              <span>KES {transaction.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment */}
          <div className="mt-4 pt-4 border-t border-dashed border-gray-300">
            <div className="flex justify-between text-gray-600">
              <span>Payment Method</span>
              <span className="capitalize font-medium text-black">{transaction.paymentMethod}</span>
            </div>
            {transaction.paymentMethod === 'cash' && (
              <>
                <div className="flex justify-between text-gray-600 text-xs mt-1">
                  <span>Cash Received</span>
                  <span>KES {transaction.cashReceived?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-xs">
                  <span>Change</span>
                  <span className="text-green-600">KES {transaction.change?.toFixed(2)}</span>
                </div>
              </>
            )}
            {transaction.paymentMethod === 'mpesa' && (
              <div className="flex justify-between text-gray-600 text-xs mt-1">
                <span>M-Pesa Number</span>
                <span>{transaction.mpesaNumber}</span>
              </div>
            )}
          </div>

          {/* Points */}
          {customer && (
            <div className="mt-4 pt-4 border-t border-dashed border-gray-300 text-center">
              <p className="text-stingg-teal font-semibold">
                +{transaction.pointsEarned} points earned
              </p>
              <p className="text-gray-500 text-xs">
                Total points: {customer.points}
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-dashed border-gray-300 text-center text-gray-500 text-xs">
            <p className="font-bold">*** ASANTE KWA KUNUNUA ***</p>
            <p className="mt-1">Thank you for shopping!</p>
            <p>Goods sold are not returnable</p>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 bg-gray-50 flex gap-2">
          <button
            onClick={handlePrint}
            className="flex-1 py-3 bg-stingg-teal rounded-xl text-black font-medium flex items-center justify-center gap-2 hover:bg-stingg-teal/90"
          >
            <Printer size={18} />
            Print Receipt
          </button>
          <button
            onClick={onClose}
            className="px-4 py-3 bg-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-300"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
