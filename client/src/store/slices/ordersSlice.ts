import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface OrderItem {
  id: string
  productId: string
  productName: string
  productCode: string
  quantity: number
  unitPrice: number
  discount: number
  tax: number
  totalAmount: number
}

interface Order {
  id: string
  orderNumber: string
  customerId: string
  customerName: string
  salesPersonId: string
  salesPersonName: string
  orderDate: string
  deliveryDate?: string
  status: 'draft' | 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  items: OrderItem[]
  subtotal: number
  discountAmount: number
  taxAmount: number
  totalAmount: number
  paymentTerms: string
  notes?: string
  approvalStatus: 'pending' | 'approved' | 'rejected'
  approvedBy?: string
  approvedAt?: string
  createdAt: string
  updatedAt: string
}

interface OrdersState {
  orders: Order[]
  selectedOrder: Order | null
  loading: boolean
  error: string | null
  filters: {
    status?: string
    customerId?: string
    salesPersonId?: string
    dateFrom?: string
    dateTo?: string
  }
}

const initialState: OrdersState = {
  orders: [],
  selectedOrder: null,
  loading: false,
  error: null,
  filters: {},
}

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (params?: {
    status?: string
    customerId?: string
    salesPersonId?: string
    dateFrom?: string
    dateTo?: string
    page?: number
    limit?: number
  }) => {
    const response = await api.get('/api/orders', { params })
    return response.data
  }
)

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/orders', orderData)
    return response.data
  }
)

export const updateOrder = createAsyncThunk(
  'orders/updateOrder',
  async ({ id, ...updateData }: Partial<Order> & { id: string }) => {
    const response = await api.put(`/api/orders/${id}`, updateData)
    return response.data
  }
)

export const approveOrder = createAsyncThunk(
  'orders/approveOrder',
  async ({ orderId, approvalData }: { orderId: string; approvalData: { approved: boolean; notes?: string } }) => {
    const response = await api.post(`/api/orders/${orderId}/approve`, approvalData)
    return response.data
  }
)

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setSelectedOrder: (state, action) => {
      state.selectedOrder = action.payload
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
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false
        state.orders = action.payload
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch orders'
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.orders.unshift(action.payload)
      })
      .addCase(updateOrder.fulfilled, (state, action) => {
        const index = state.orders.findIndex(order => order.id === action.payload.id)
        if (index !== -1) {
          state.orders[index] = action.payload
        }
      })
      .addCase(approveOrder.fulfilled, (state, action) => {
        const index = state.orders.findIndex(order => order.id === action.payload.id)
        if (index !== -1) {
          state.orders[index] = action.payload
        }
      })
  },
})

export const { setSelectedOrder, setFilters, clearFilters, clearError } = ordersSlice.actions
export default ordersSlice.reducer