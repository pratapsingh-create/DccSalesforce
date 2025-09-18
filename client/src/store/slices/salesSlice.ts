import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface Customer {
  id: string
  name: string
  code: string
  type: 'distributor' | 'retailer' | 'wholesaler'
  contactPerson: string
  phoneNumber: string
  email: string
  address: string
  city: string
  state: string
  zipCode: string
  latitude?: number
  longitude?: number
  creditLimit: number
  outstandingAmount: number
  routeId: string
  salesPersonId: string
  isActive: boolean
  lastVisitDate?: string
  createdAt: string
  updatedAt: string
}

interface Visit {
  id: string
  customerId: string
  salesPersonId: string
  visitDate: string
  visitTime: string
  purpose: 'sales' | 'collection' | 'service' | 'survey'
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled'
  notes?: string
  latitude?: number
  longitude?: number
  checkInTime?: string
  checkOutTime?: string
  ordersCreated: number
  amountCollected: number
  createdAt: string
  updatedAt: string
}

interface SalesTarget {
  id: string
  salesPersonId: string
  period: 'monthly' | 'quarterly' | 'yearly'
  year: number
  month?: number
  quarter?: number
  targetAmount: number
  achievedAmount: number
  targetUnits: number
  achievedUnits: number
  productTargets: Array<{
    productId: string
    targetUnits: number
    achievedUnits: number
  }>
}

interface SalesState {
  customers: Customer[]
  visits: Visit[]
  targets: SalesTarget[]
  selectedCustomer: Customer | null
  loading: boolean
  error: string | null
}

const initialState: SalesState = {
  customers: [],
  visits: [],
  targets: [],
  selectedCustomer: null,
  loading: false,
  error: null,
}

export const fetchCustomers = createAsyncThunk(
  'sales/fetchCustomers',
  async (params?: { routeId?: string; salesPersonId?: string }) => {
    const response = await api.get('/api/sales/customers', { params })
    return response.data
  }
)

export const fetchVisits = createAsyncThunk(
  'sales/fetchVisits',
  async (params?: { salesPersonId?: string; date?: string }) => {
    const response = await api.get('/api/sales/visits', { params })
    return response.data
  }
)

export const createVisit = createAsyncThunk(
  'sales/createVisit',
  async (visitData: Omit<Visit, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/sales/visits', visitData)
    return response.data
  }
)

export const updateVisit = createAsyncThunk(
  'sales/updateVisit',
  async ({ id, ...updateData }: Partial<Visit> & { id: string }) => {
    const response = await api.put(`/api/sales/visits/${id}`, updateData)
    return response.data
  }
)

export const fetchSalesTargets = createAsyncThunk(
  'sales/fetchTargets',
  async (params?: { salesPersonId?: string; period?: string }) => {
    const response = await api.get('/api/sales/targets', { params })
    return response.data
  }
)

const salesSlice = createSlice({
  name: 'sales',
  initialState,
  reducers: {
    setSelectedCustomer: (state, action) => {
      state.selectedCustomer = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomers.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.loading = false
        state.customers = action.payload
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch customers'
      })
      .addCase(fetchVisits.fulfilled, (state, action) => {
        state.visits = action.payload
      })
      .addCase(createVisit.fulfilled, (state, action) => {
        state.visits.push(action.payload)
      })
      .addCase(updateVisit.fulfilled, (state, action) => {
        const index = state.visits.findIndex(visit => visit.id === action.payload.id)
        if (index !== -1) {
          state.visits[index] = action.payload
        }
      })
      .addCase(fetchSalesTargets.fulfilled, (state, action) => {
        state.targets = action.payload
      })
  },
})

export const { setSelectedCustomer, clearError } = salesSlice.actions
export default salesSlice.reducer