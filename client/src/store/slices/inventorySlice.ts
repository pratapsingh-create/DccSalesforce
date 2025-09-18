import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface BatchLot {
  id: string
  productId: string
  batchNumber: string
  lotNumber: string
  manufacturingDate: string
  expiryDate: string
  quantity: number
  remainingQuantity: number
  supplierName: string
  purchasePrice: number
  isActive: boolean
  createdAt: string
}

interface SerialNumber {
  id: string
  productId: string
  serialNumber: string
  batchId?: string
  status: 'available' | 'sold' | 'damaged' | 'returned'
  customerId?: string
  soldDate?: string
  warrantyExpiry?: string
  locationId: string
  createdAt: string
}

interface StockTransfer {
  id: string
  transferNumber: string
  fromLocationId: string
  fromLocationName: string
  toLocationId: string
  toLocationName: string
  transferDate: string
  status: 'pending' | 'in_transit' | 'completed' | 'cancelled'
  items: Array<{
    productId: string
    productName: string
    quantity: number
    batchId?: string
    serialNumbers?: string[]
  }>
  requestedBy: string
  approvedBy?: string
  completedBy?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

interface InventoryValuation {
  id: string
  productId: string
  productName: string
  locationId: string
  locationName: string
  method: 'FIFO' | 'LIFO' | 'WEIGHTED_AVERAGE'
  currentStock: number
  averageCost: number
  totalValue: number
  lastUpdated: string
  costLayers: Array<{
    quantity: number
    unitCost: number
    totalCost: number
    date: string
  }>
}

interface ExpiryAlert {
  id: string
  productId: string
  productName: string
  batchId: string
  batchNumber: string
  expiryDate: string
  daysToExpiry: number
  quantity: number
  locationId: string
  locationName: string
  alertLevel: 'warning' | 'critical' | 'expired'
  isAcknowledged: boolean
  createdAt: string
}

interface Product {
  id: string
  name: string
  code: string
  description?: string
  category: string
  brand: string
  unitOfMeasure: string
  basePrice: number
  taxRate: number
  isActive: boolean
  trackBatches: boolean
  trackSerialNumbers: boolean
  shelfLife: number // in days
  minimumShelfLife: number // minimum days before expiry to accept
  createdAt: string
  updatedAt: string
}

interface Stock {
  id: string
  productId: string
  locationId: string
  locationType: 'warehouse' | 'van' | 'outlet'
  currentStock: number
  reservedStock: number
  availableStock: number
  minimumStock: number
  maximumStock: number
  reorderLevel: number
  lastUpdated: string
}

interface StockMovement {
  id: string
  productId: string
  locationId: string
  movementType: 'in' | 'out' | 'transfer' | 'adjustment'
  quantity: number
  reason: string
  referenceNumber?: string
  notes?: string
  createdBy: string
  createdAt: string
}

interface InventoryState {
  products: Product[]
  stocks: Stock[]
  movements: StockMovement[]
  batches: BatchLot[]
  serialNumbers: SerialNumber[]
  stockTransfers: StockTransfer[]
  inventoryValuation: InventoryValuation[]
  expiryAlerts: ExpiryAlert[]
  selectedProduct: Product | null
  loading: boolean
  error: string | null
  filters: {
    category?: string
    brand?: string
    locationId?: string
    lowStock?: boolean
  }
}

const initialState: InventoryState = {
  products: [],
  stocks: [],
  movements: [],
  batches: [],
  serialNumbers: [],
  stockTransfers: [],
  inventoryValuation: [],
  expiryAlerts: [],
  selectedProduct: null,
  loading: false,
  error: null,
  filters: {},
}

export const fetchProducts = createAsyncThunk(
  'inventory/fetchProducts',
  async (params?: { category?: string; brand?: string; isActive?: boolean }) => {
    const response = await api.get('/api/inventory/products', { params })
    return response.data
  }
)

export const fetchStocks = createAsyncThunk(
  'inventory/fetchStocks',
  async (params?: { locationId?: string; productId?: string; lowStock?: boolean }) => {
    const response = await api.get('/api/inventory/stocks', { params })
    return response.data
  }
)

export const fetchStockMovements = createAsyncThunk(
  'inventory/fetchMovements',
  async (params?: { productId?: string; locationId?: string; dateFrom?: string; dateTo?: string }) => {
    const response = await api.get('/api/inventory/movements', { params })
    return response.data
  }
)

export const createStockMovement = createAsyncThunk(
  'inventory/createMovement',
  async (movementData: Omit<StockMovement, 'id' | 'createdAt'>) => {
    const response = await api.post('/api/inventory/movements', movementData)
    return response.data
  }
)

export const updateStock = createAsyncThunk(
  'inventory/updateStock',
  async ({ id, ...updateData }: Partial<Stock> & { id: string }) => {
    const response = await api.put(`/api/inventory/stocks/${id}`, updateData)
    return response.data
  }
)

export const fetchBatches = createAsyncThunk(
  'inventory/fetchBatches',
  async (params?: { productId?: string; locationId?: string; nearExpiry?: boolean }) => {
    const response = await api.get('/api/inventory/batches', { params })
    return response.data
  }
)

export const createBatch = createAsyncThunk(
  'inventory/createBatch',
  async (batchData: Omit<BatchLot, 'id' | 'createdAt' | 'remainingQuantity'>) => {
    const response = await api.post('/api/inventory/batches', batchData)
    return response.data
  }
)

export const fetchSerialNumbers = createAsyncThunk(
  'inventory/fetchSerialNumbers',
  async (params?: { productId?: string; status?: string; locationId?: string }) => {
    const response = await api.get('/api/inventory/serial-numbers', { params })
    return response.data
  }
)

export const createSerialNumbers = createAsyncThunk(
  'inventory/createSerialNumbers',
  async (serialData: { productId: string; serialNumbers: string[]; batchId?: string; locationId: string }) => {
    const response = await api.post('/api/inventory/serial-numbers', serialData)
    return response.data
  }
)

export const createStockTransfer = createAsyncThunk(
  'inventory/createStockTransfer',
  async (transferData: Omit<StockTransfer, 'id' | 'transferNumber' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/inventory/stock-transfers', transferData)
    return response.data
  }
)

export const updateStockTransfer = createAsyncThunk(
  'inventory/updateStockTransfer',
  async ({ id, ...updateData }: Partial<StockTransfer> & { id: string }) => {
    const response = await api.put(`/api/inventory/stock-transfers/${id}`, updateData)
    return response.data
  }
)

export const fetchInventoryValuation = createAsyncThunk(
  'inventory/fetchValuation',
  async (params?: { locationId?: string; method?: string; asOfDate?: string }) => {
    const response = await api.get('/api/inventory/valuation', { params })
    return response.data
  }
)

export const calculateInventoryValuation = createAsyncThunk(
  'inventory/calculateValuation',
  async (params: { locationId?: string; method: 'FIFO' | 'LIFO' | 'WEIGHTED_AVERAGE'; asOfDate: string }) => {
    const response = await api.post('/api/inventory/valuation/calculate', params)
    return response.data
  }
)

export const fetchExpiryAlerts = createAsyncThunk(
  'inventory/fetchExpiryAlerts',
  async (params?: { locationId?: string; alertLevel?: string; daysAhead?: number }) => {
    const response = await api.get('/api/inventory/expiry-alerts', { params })
    return response.data
  }
)

export const acknowledgeExpiryAlert = createAsyncThunk(
  'inventory/acknowledgeAlert',
  async (alertId: string) => {
    const response = await api.put(`/api/inventory/expiry-alerts/${alertId}/acknowledge`)
    return response.data
  }
)

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    setSelectedProduct: (state, action) => {
      state.selectedProduct = action.payload
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearFilters: (state) => {
      state.filters = {}
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        state.products = action.payload
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch products'
      })
      .addCase(fetchStocks.fulfilled, (state, action) => {
        state.stocks = action.payload
      })
      .addCase(fetchStockMovements.fulfilled, (state, action) => {
        state.movements = action.payload
      })
      .addCase(createStockMovement.fulfilled, (state, action) => {
        state.movements.unshift(action.payload)
      })
      .addCase(updateStock.fulfilled, (state, action) => {
        const index = state.stocks.findIndex(stock => stock.id === action.payload.id)
        if (index !== -1) {
          state.stocks[index] = action.payload
        }
      })
      .addCase(fetchBatches.fulfilled, (state, action) => {
        state.batches = action.payload
      })
      .addCase(createBatch.fulfilled, (state, action) => {
        state.batches.push(action.payload)
      })
      .addCase(fetchSerialNumbers.fulfilled, (state, action) => {
        state.serialNumbers = action.payload
      })
      .addCase(createSerialNumbers.fulfilled, (state, action) => {
        state.serialNumbers.push(...action.payload)
      })
      .addCase(createStockTransfer.fulfilled, (state, action) => {
        state.stockTransfers.unshift(action.payload)
      })
      .addCase(updateStockTransfer.fulfilled, (state, action) => {
        const index = state.stockTransfers.findIndex(transfer => transfer.id === action.payload.id)
        if (index !== -1) {
          state.stockTransfers[index] = action.payload
        }
      })
      .addCase(fetchInventoryValuation.fulfilled, (state, action) => {
        state.inventoryValuation = action.payload
      })
      .addCase(calculateInventoryValuation.fulfilled, (state, action) => {
        state.inventoryValuation = action.payload
      })
      .addCase(fetchExpiryAlerts.fulfilled, (state, action) => {
        state.expiryAlerts = action.payload
      })
      .addCase(acknowledgeExpiryAlert.fulfilled, (state, action) => {
        const index = state.expiryAlerts.findIndex(alert => alert.id === action.payload.id)
        if (index !== -1) {
          state.expiryAlerts[index] = action.payload
        }
      })
  },
})

export const { setSelectedProduct, setFilters, clearFilters, clearError } = inventorySlice.actions
export default inventorySlice.reducer