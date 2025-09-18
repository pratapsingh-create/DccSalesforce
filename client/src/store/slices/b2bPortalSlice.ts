import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface B2BCustomer {
  id: string
  companyName: string
  contactPerson: string
  email: string
  phoneNumber: string
  address: string
  city: string
  state: string
  zipCode: string
  creditLimit: number
  availableCredit: number
  paymentTerms: number
  priceGroup: string
  isActive: boolean
  lastLoginAt?: string
  registrationDate: string
}

interface B2BProduct {
  id: string
  name: string
  code: string
  description: string
  category: string
  brand: string
  unitOfMeasure: string
  basePrice: number
  customerPrice: number
  discountPercentage: number
  availableStock: number
  minimumOrderQuantity: number
  images: string[]
  specifications: Record<string, string>
  isActive: boolean
}

interface B2BOrder {
  id: string
  orderNumber: string
  customerId: string
  orderDate: string
  requestedDeliveryDate: string
  status: 'draft' | 'submitted' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  items: Array<{
    productId: string
    productName: string
    quantity: number
    unitPrice: number
    discountAmount: number
    totalAmount: number
  }>
  subtotal: number
  discountAmount: number
  taxAmount: number
  shippingAmount: number
  totalAmount: number
  notes?: string
  shippingAddress: {
    address: string
    city: string
    state: string
    zipCode: string
    contactPerson: string
    phoneNumber: string
  }
  createdAt: string
  updatedAt: string
}

interface B2BQuote {
  id: string
  quoteNumber: string
  customerId: string
  validUntil: string
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'
  items: Array<{
    productId: string
    productName: string
    quantity: number
    unitPrice: number
    discountPercentage: number
    totalAmount: number
  }>
  subtotal: number
  discountAmount: number
  taxAmount: number
  totalAmount: number
  terms: string
  notes?: string
  createdAt: string
}

interface B2BPortalState {
  customer: B2BCustomer | null
  products: B2BProduct[]
  orders: B2BOrder[]
  quotes: B2BQuote[]
  cart: Array<{
    productId: string
    quantity: number
    unitPrice: number
  }>
  selectedProduct: B2BProduct | null
  loading: boolean
  error: string | null
  filters: {
    category?: string
    brand?: string
    priceRange?: { min: number; max: number }
    inStock?: boolean
  }
}

const initialState: B2BPortalState = {
  customer: null,
  products: [],
  orders: [],
  quotes: [],
  cart: [],
  selectedProduct: null,
  loading: false,
  error: null,
  filters: {},
}

export const b2bLogin = createAsyncThunk(
  'b2bPortal/login',
  async (credentials: { email: string; password: string }) => {
    const response = await api.post('/api/b2b/auth/login', credentials)
    localStorage.setItem('b2bToken', response.data.token)
    return response.data
  }
)

export const fetchB2BProducts = createAsyncThunk(
  'b2bPortal/fetchProducts',
  async (params?: {
    category?: string
    brand?: string
    priceRange?: { min: number; max: number }
    inStock?: boolean
    search?: string
  }) => {
    const response = await api.get('/api/b2b/products', { params })
    return response.data
  }
)

export const fetchB2BOrders = createAsyncThunk(
  'b2bPortal/fetchOrders',
  async (params?: { status?: string; dateRange?: { start: string; end: string } }) => {
    const response = await api.get('/api/b2b/orders', { params })
    return response.data
  }
)

export const createB2BOrder = createAsyncThunk(
  'b2bPortal/createOrder',
  async (orderData: Omit<B2BOrder, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/b2b/orders', orderData)
    return response.data
  }
)

export const fetchB2BQuotes = createAsyncThunk(
  'b2bPortal/fetchQuotes',
  async () => {
    const response = await api.get('/api/b2b/quotes')
    return response.data
  }
)

export const requestB2BQuote = createAsyncThunk(
  'b2bPortal/requestQuote',
  async (quoteData: Omit<B2BQuote, 'id' | 'quoteNumber' | 'createdAt' | 'status'>) => {
    const response = await api.post('/api/b2b/quotes', quoteData)
    return response.data
  }
)

export const addToCart = createAsyncThunk(
  'b2bPortal/addToCart',
  async (item: { productId: string; quantity: number }) => {
    const response = await api.post('/api/b2b/cart', item)
    return response.data
  }
)

export const updateCartItem = createAsyncThunk(
  'b2bPortal/updateCartItem',
  async (params: { productId: string; quantity: number }) => {
    const response = await api.put(`/api/b2b/cart/${params.productId}`, { quantity: params.quantity })
    return response.data
  }
)

export const removeFromCart = createAsyncThunk(
  'b2bPortal/removeFromCart',
  async (productId: string) => {
    await api.delete(`/api/b2b/cart/${productId}`)
    return productId
  }
)

const b2bPortalSlice = createSlice({
  name: 'b2bPortal',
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
    clearCart: (state) => {
      state.cart = []
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(b2bLogin.fulfilled, (state, action) => {
        state.customer = action.payload.customer
      })
      .addCase(fetchB2BProducts.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchB2BProducts.fulfilled, (state, action) => {
        state.loading = false
        state.products = action.payload
      })
      .addCase(fetchB2BProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch products'
      })
      .addCase(fetchB2BOrders.fulfilled, (state, action) => {
        state.orders = action.payload
      })
      .addCase(createB2BOrder.fulfilled, (state, action) => {
        state.orders.unshift(action.payload)
        state.cart = []
      })
      .addCase(fetchB2BQuotes.fulfilled, (state, action) => {
        state.quotes = action.payload
      })
      .addCase(requestB2BQuote.fulfilled, (state, action) => {
        state.quotes.unshift(action.payload)
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        const existingItem = state.cart.find(item => item.productId === action.payload.productId)
        if (existingItem) {
          existingItem.quantity += action.payload.quantity
        } else {
          state.cart.push(action.payload)
        }
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        const item = state.cart.find(item => item.productId === action.payload.productId)
        if (item) {
          item.quantity = action.payload.quantity
        }
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.cart = state.cart.filter(item => item.productId !== action.payload)
      })
  },
})

export const { setSelectedProduct, setFilters, clearFilters, clearCart, clearError } = b2bPortalSlice.actions
export default b2bPortalSlice.reducer