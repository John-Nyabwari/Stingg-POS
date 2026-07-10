import { useState, useRef } from 'react'
import { useStore } from '../store/useStore'
import { Product } from '../types'
import { Search, Plus, Edit2, Trash2, X, Upload, Package, FileSpreadsheet, CheckCircle, AlertTriangle } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import * as XLSX from 'xlsx'

export function Inventory() {
  const { products, addProduct, updateProduct, deleteProduct, addBatchProducts } = useStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showBatchModal, setShowBatchModal] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [batchInput, setBatchInput] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Import state
  const [importData, setImportData] = useState<{ headers: string[]; rows: any[][] } | null>(null)
  const [importFileName, setImportFileName] = useState('')
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({
    name: '',
    barcode: '',
    price: '',
    cost: '',
    stock: '',
    category: '',
    batchCode: '',
    points: '',
  })
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview' | 'done'>('upload')
  const [parsedProducts, setParsedProducts] = useState<Omit<Product, 'id'>[]>([])

  const [formData, setFormData] = useState({
    name: '',
    barcode: '',
    price: '',
    cost: '',
    stock: '',
    category: '',
    batchCode: '',
    points: '',
  })

  const categories = ['All', ...new Set(products.map((p) => p.category))]

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery)
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const handleSubmit = () => {
    const productData = {
      name: formData.name,
      barcode: formData.barcode,
      price: parseFloat(formData.price),
      cost: parseFloat(formData.cost),
      stock: parseInt(formData.stock),
      category: formData.category,
      batchCode: formData.batchCode,
      points: parseInt(formData.points) || 1,
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, productData)
    } else {
      addProduct(productData)
    }

    resetForm()
  }

  const resetForm = () => {
    setFormData({
      name: '',
      barcode: '',
      price: '',
      cost: '',
      stock: '',
      category: '',
      batchCode: '',
      points: '',
    })
    setEditingProduct(null)
    setShowAddModal(false)
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      barcode: product.barcode,
      price: product.price.toString(),
      cost: product.cost.toString(),
      stock: product.stock.toString(),
      category: product.category,
      batchCode: product.batchCode || '',
      points: product.points.toString(),
    })
    setShowAddModal(true)
  }

  const handleBatchInput = () => {
    const lines = batchInput.trim().split('\n')
    const newProducts: Omit<Product, 'id'>[] = []

    lines.forEach((line) => {
      const parts = line.split(',').map((p) => p.trim())
      if (parts.length >= 4) {
        newProducts.push({
          name: parts[0],
          barcode: parts[1] || `BATCH-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          price: parseFloat(parts[2]) || 0,
          cost: parseFloat(parts[3]) || 0,
          stock: parseInt(parts[4]) || 0,
          category: parts[5] || 'Uncategorized',
          batchCode: parts[6] || '',
          points: parseInt(parts[7]) || 1,
        })
      }
    })

    if (newProducts.length > 0) {
      addBatchProducts(newProducts)
      setBatchInput('')
      setShowBatchModal(false)
    }
  }

  // Import handlers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setImportFileName(file.name)
    const reader = new FileReader()

    reader.onload = (event) => {
      const data = event.target?.result
      const workbook = XLSX.read(data, { type: 'binary' })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]

      if (jsonData.length < 2) return

      const headers = jsonData[0].map((h: any) => String(h || '').trim())
      const rows = jsonData.slice(1)

      setImportData({ headers, rows })
      setImportStep('mapping')

      // Auto-detect column mappings
      const mapping: Record<string, string> = { name: '', barcode: '', price: '', cost: '', stock: '', category: '', batchCode: '', points: '' }
      headers.forEach((h) => {
        const lower = h.toLowerCase()
        if (lower.includes('name') || lower.includes('product')) mapping.name = h
        else if (lower.includes('barcode') || lower.includes('code')) mapping.barcode = h
        else if (lower.includes('price') && !lower.includes('cost')) mapping.price = h
        else if (lower.includes('cost')) mapping.cost = h
        else if (lower.includes('stock') || lower.includes('qty') || lower.includes('quantity')) mapping.stock = h
        else if (lower.includes('category') || lower.includes('type')) mapping.category = h
        else if (lower.includes('batch')) mapping.batchCode = h
        else if (lower.includes('point')) mapping.points = h
      })
      setColumnMapping(mapping)
    }

    reader.readAsBinaryString(file)
    e.target.value = ''
  }

  const handleMapAndPreview = () => {
    if (!importData) return
    const { headers, rows } = importData

    const products: Omit<Product, 'id'>[] = rows
      .filter((row) => row.some((cell) => cell !== null && cell !== undefined && cell !== ''))
      .map((row) => {
        const getField = (field: string) => {
          const colName = columnMapping[field]
          if (!colName) return ''
          const colIndex = headers.indexOf(colName)
          return colIndex >= 0 ? row[colIndex] : ''
        }

        return {
          name: String(getField('name') || 'Unnamed Product'),
          barcode: String(getField('barcode') || `IMP-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`),
          price: parseFloat(String(getField('price') || '0')) || 0,
          cost: parseFloat(String(getField('cost') || '0')) || 0,
          stock: parseInt(String(getField('stock') || '0')) || 0,
          category: String(getField('category') || 'Uncategorized'),
          batchCode: String(getField('batchCode') || ''),
          points: parseInt(String(getField('points') || '1')) || 1,
        }
      })

    setParsedProducts(products)
    setImportStep('preview')
  }

  const handleConfirmImport = () => {
    if (parsedProducts.length > 0) {
      addBatchProducts(parsedProducts)
    }
    setImportStep('done')
    setTimeout(() => {
      setShowImportModal(false)
      resetImport()
    }, 1500)
  }

  const resetImport = () => {
    setImportData(null)
    setImportFileName('')
    setColumnMapping({ name: '', barcode: '', price: '', cost: '', stock: '', category: '', batchCode: '', points: '' })
    setImportStep('upload')
    setParsedProducts([])
  }

  return (
    <div className="p-6 h-screen overflow-y-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            Inventory <span className="text-stingg-teal">Management</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>{products.length} products in stock</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="px-4 py-3 rounded-xl bg-stingg-green/20 text-stingg-green font-medium flex items-center gap-2 hover:bg-stingg-green/30 transition-all"
          >
            <FileSpreadsheet size={18} />
            Import File
          </button>
          <button
            onClick={() => setShowBatchModal(true)}
            className="px-4 py-3 rounded-xl bg-stingg-gold/20 text-stingg-gold font-medium flex items-center gap-2 hover:bg-stingg-gold/30 transition-all"
          >
            <Upload size={18} />
            Batch Input
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-3 rounded-xl bg-stingg-teal text-black font-medium flex items-center gap-2 hover:bg-stingg-teal/90 transition-all"
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2" size={20} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-stingg-teal/50 transition-colors"
            style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
          style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="glass rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left text-sm" style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)' }}>
              <th className="p-4 font-medium">Product</th>
              <th className="p-4 font-medium">Barcode</th>
              <th className="p-4 font-medium">Category</th>
              <th className="p-4 font-medium">Price</th>
              <th className="p-4 font-medium">Cost</th>
              <th className="p-4 font-medium">Stock</th>
              <th className="p-4 font-medium">Points</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product.id} className="transition-colors" style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-stingg-teal/10 flex items-center justify-center">
                      <Package className="text-stingg-teal" size={18} />
                    </div>
                    <div>
                      <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{product.name}</p>
                      {product.batchCode && (
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Batch: {product.batchCode}</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="p-4 font-mono text-sm" style={{ color: 'var(--text-secondary)' }}>{product.barcode}</td>
                <td className="p-4">
                  <span className="px-2 py-1 rounded-lg bg-stingg-teal/10 text-stingg-teal text-xs">
                    {product.category}
                  </span>
                </td>
                <td className="p-4 text-stingg-gold font-semibold">KES {product.price.toFixed(2)}</td>
                <td className="p-4" style={{ color: 'var(--text-secondary)' }}>KES {product.cost.toFixed(2)}</td>
                <td className="p-4">
                  <span className={`font-semibold ${product.stock < 10 ? 'text-red-400' : 'text-stingg-green'}`}>
                    {product.stock}
                  </span>
                </td>
                <td className="p-4 text-stingg-green">{product.points}</td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleEdit(product)}
                      className="p-2 rounded-lg hover:text-stingg-teal hover:bg-stingg-teal/10 transition-all"
                      style={{ background: 'var(--glass-bg)', color: 'var(--text-secondary)' }}
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => deleteProduct(product.id)}
                      className="p-2 rounded-lg hover:text-red-400 hover:bg-red-400/10 transition-all"
                      style={{ background: 'var(--glass-bg)', color: 'var(--text-secondary)' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="glass-dark rounded-2xl p-6 w-full max-w-lg slide-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h3>
              <button onClick={resetForm} style={{ color: 'var(--text-muted)' }} className="hover:text-stingg-teal">
                <X size={24} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Product Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Barcode</label>
                <input
                  type="text"
                  value={formData.barcode}
                  onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                  placeholder="Enter barcode"
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                  placeholder="e.g., Drinks, Snacks"
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Price (KES)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Cost (KES)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.cost}
                  onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Stock</label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Points</label>
                <input
                  type="number"
                  value={formData.points}
                  onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                  placeholder="1"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Batch Code (optional)</label>
                <input
                  type="text"
                  value={formData.batchCode}
                  onChange={(e) => setFormData({ ...formData, batchCode: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 focus:outline-none focus:border-stingg-teal/50"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                  placeholder="Enter batch code"
                />
              </div>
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
                disabled={!formData.name || !formData.price}
                className="flex-1 py-3 rounded-xl bg-stingg-teal text-black font-medium hover:bg-stingg-teal/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {editingProduct ? 'Update Product' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Batch Input Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="glass-dark rounded-2xl p-6 w-full max-w-2xl slide-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Batch Input Products</h3>
              <button onClick={() => setShowBatchModal(false)} style={{ color: 'var(--text-muted)' }} className="hover:text-stingg-teal">
                <X size={24} />
              </button>
            </div>

            <div className="mb-4">
              <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                Enter products in CSV format: Name, Barcode, Price, Cost, Stock, Category, BatchCode, Points
              </p>
              <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
                Example: Coca-Cola 330ml, 5000112637922, 1.50, 0.80, 100, Drinks, CC330, 2
              </p>
              <textarea
                value={batchInput}
                onChange={(e) => setBatchInput(e.target.value)}
                rows={10}
                className="w-full rounded-xl px-4 py-3 font-mono text-sm focus:outline-none focus:border-stingg-teal/50 resize-none"
                style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
                placeholder="Product Name, Barcode, Price, Cost, Stock, Category, BatchCode, Points&#10;Coca-Cola 330ml, 5000112637922, 1.50, 0.80, 100, Drinks, CC330, 2&#10;Lay's Chips, 5000159484695, 2.99, 1.50, 50, Snacks, LC001, 3"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowBatchModal(false)}
                className="flex-1 py-3 rounded-xl font-medium transition-all"
                style={{ background: 'var(--glass-bg)', color: 'var(--text-primary)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleBatchInput}
                disabled={!batchInput.trim()}
                className="flex-1 py-3 rounded-xl bg-stingg-gold text-black font-medium hover:bg-stingg-gold/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Import Products
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import File Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="glass-dark rounded-2xl p-6 w-full max-w-2xl slide-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Import Products from File</h3>
              <button onClick={() => { setShowImportModal(false); resetImport() }} style={{ color: 'var(--text-muted)' }} className="hover:text-stingg-teal">
                <X size={24} />
              </button>
            </div>

            {/* Step 1: Upload */}
            {importStep === 'upload' && (
              <div>
                <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                  Upload a CSV or Excel file (.csv, .xlsx, .xls) to import products.
                </p>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all hover:border-stingg-teal/50"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <FileSpreadsheet size={48} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
                  <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Click to select file</p>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Supports CSV, XLSX, XLS</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="mt-4 glass rounded-xl p-4">
                  <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>Expected columns:</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Name, Barcode, Price, Cost, Stock, Category, Batch Code, Points
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    Column names are auto-detected. You can adjust mappings in the next step.
                  </p>
                </div>
              </div>
            )}

            {/* Step 2: Column Mapping */}
            {importStep === 'mapping' && importData && (
              <div>
                <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                  File: <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{importFileName}</span>
                </p>
                <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                  {importData.rows.length} rows found. Map your columns to product fields:
                </p>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  {Object.entries(columnMapping).map(([field, selectedCol]) => (
                    <div key={field}>
                      <label className="block text-sm font-medium mb-1 capitalize" style={{ color: 'var(--text-primary)' }}>
                        {field === 'batchCode' ? 'Batch Code' : field}
                      </label>
                      <select
                        value={selectedCol}
                        onChange={(e) => setColumnMapping({ ...columnMapping, [field]: e.target.value })}
                        className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-stingg-teal/50"
                        style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                      >
                        <option value="">-- Skip --</option>
                        {importData.headers.map((h) => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                <div className="glass rounded-xl p-3 mb-6">
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Preview: First row — {importData.rows[0]?.map((cell, i) => `${importData.headers[i]}: ${cell}`).join(', ')}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setImportStep('upload')}
                    className="flex-1 py-3 rounded-xl font-medium"
                    style={{ background: 'var(--glass-bg)', color: 'var(--text-primary)' }}>
                    Back
                  </button>
                  <button onClick={handleMapAndPreview}
                    disabled={!columnMapping.name}
                    className="flex-1 py-3 rounded-xl bg-stingg-teal text-black font-medium hover:bg-stingg-teal/90 disabled:opacity-50 disabled:cursor-not-allowed">
                    Preview Import
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Preview */}
            {importStep === 'preview' && (
              <div>
                <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                  Preview — <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{parsedProducts.length} products</span> ready to import:
                </p>

                <div className="max-h-64 overflow-y-auto mb-6">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left" style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                        <th className="pb-2 font-medium">Name</th>
                        <th className="pb-2 font-medium">Barcode</th>
                        <th className="pb-2 font-medium">Price</th>
                        <th className="pb-2 font-medium">Cost</th>
                        <th className="pb-2 font-medium">Stock</th>
                        <th className="pb-2 font-medium">Category</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedProducts.slice(0, 20).map((p, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td className="py-2" style={{ color: 'var(--text-primary)' }}>{p.name}</td>
                          <td className="py-2 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{p.barcode}</td>
                          <td className="py-2 text-stingg-gold">{p.price.toFixed(2)}</td>
                          <td className="py-2" style={{ color: 'var(--text-secondary)' }}>{p.cost.toFixed(2)}</td>
                          <td className="py-2" style={{ color: 'var(--text-primary)' }}>{p.stock}</td>
                          <td className="py-2" style={{ color: 'var(--text-secondary)' }}>{p.category}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {parsedProducts.length > 20 && (
                    <p className="text-xs mt-2 text-center" style={{ color: 'var(--text-muted)' }}>
                      + {parsedProducts.length - 20} more products
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setImportStep('mapping')}
                    className="flex-1 py-3 rounded-xl font-medium"
                    style={{ background: 'var(--glass-bg)', color: 'var(--text-primary)' }}>
                    Back
                  </button>
                  <button onClick={handleConfirmImport}
                    className="flex-1 py-3 rounded-xl bg-stingg-green text-black font-medium hover:bg-stingg-green/90">
                    Import {parsedProducts.length} Products
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Done */}
            {importStep === 'done' && (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-full bg-stingg-green/20 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} className="text-stingg-green" />
                </div>
                <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Import Complete!</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{parsedProducts.length} products added to inventory</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
