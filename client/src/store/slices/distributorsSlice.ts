import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface Distributor {
  id: string
  name: string
  code: string
  type: 'distributor' | 'dealer' | 'chain_store'
  contactPerson: string
  phoneNumber: string
  email: string
  address: string
  city: string
  state: string
  zipCode: string
  creditLimit: number
  creditDays: number
  outstandingAmount: number
  securityDeposit: number
  commissionRate: number
  discountRate: number
  territory: string
  salesPersonId?: string
  isActive: boolean
  contractStartDate: string
  contractEndDate?: string
  performanceRating: number
  lastOrderDate?: string
  totalOrders: number
  totalRevenue: number
  createdAt: string
  updatedAt: string
}

interface DistributorPerformance {
  distributorId: string
  period: string
  salesTarget: number
  salesAchieved: number
  ordersCount: number
  averageOrderValue: number
  paymentScore: number
  overallRating: number
}

interface DistributorsState {
  distributors: Distributor[]
  performance: DistributorPerformance[]
  selectedDistributor: Distributor | null
  loading: boolean
  error: string | null
  filters: {
    type?: string
    territory?: string
    salesPersonId?: string
    isActive?: boolean
  }
}

const initialState: DistributorsState = {
  distributors: [],
  performance: [],
  selectedDistributor: null,
  loading: false,
  error: null,
  filters: {},
}

export const fetchDistributors = createAsyncThunk(
  'distributors/fetchDistributors',
  async (params?: {
    type?: string
    territory?: string
    salesPersonId?: string
    isActive?: boolean
  }) => {
    const response = await api.get('/api/distributors', { params })
    return response.data
  }
)

export const fetchDistributorPerformance = createAsyncThunk(
  'distributors/fetchPerformance',
  async (params?: { distributorId?: string; period?: string }) => {
    const response = await api.get('/api/distributors/performance', { params })
    return response.data
  }
)

export const createDistributor = createAsyncThunk(
  'distributors/createDistributor',
  async (distributorData: Omit<Distributor, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/distributors', distributorData)
    return response.data
  }
)

export const updateDistributor = createAsyncThunk(
  'distributors/updateDistributor',
  async ({ id, ...updateData }: Partial<Distributor> & { id: string }) => {
    const response = await api.put(`/api/distributors/${id}`, updateData)
    return response.data
  }
)

const distributorsSlice = createSlice({
  name: 'distributors',
  initialState,
  reducers: {
    setSelectedDistributor: (state, action) => {
      state.selectedDistributor = action.payload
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
      .addCase(fetchDistributors.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchDistributors.fulfilled, (state, action) => {
        state.loading = false
        state.distributors = action.payload
      })
      .addCase(fetchDistributors.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch distributors'
      })
      .addCase(fetchDistributorPerformance.fulfilled, (state, action) => {
        state.performance = action.payload
      })
      .addCase(createDistributor.fulfilled, (state, action) => {
        state.distributors.push(action.payload)
      })
      .addCase(updateDistributor.fulfilled, (state, action) => {
        const index = state.distributors.findIndex(dist => dist.id === action.payload.id)
        if (index !== -1) {
          state.distributors[index] = action.payload
        }
      })
  },
})

export const { setSelectedDistributor, setFilters, clearFilters, clearError } = distributorsSlice.actions
export default distributorsSlice.reducer