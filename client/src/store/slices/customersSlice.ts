import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface Customer {
  id: string
  name: string
  code: string
  type: 'distributor' | 'retailer' | 'wholesaler' | 'chain_store' | 'independent'
  vipSegment: 'silver' | 'gold' | 'platinum'
  contactPerson: string
  phoneNumber: string
  email: string
  address: string
  city: string
  state: string
  zipCode: string
  latitude: number
  longitude: number
  routeId: string
  routeName: string
  salesPersonId: string
  salesPersonName: string
  creditLimit: number
  outstandingAmount: number
  paymentTerms: number
  lastVisitDate?: string
  lastOrderDate?: string
  totalOrders: number
  totalRevenue: number
  averageOrderValue: number
  visitFrequency: number
  preferredVisitDays: string[]
  preferredVisitTime: string
  businessHours: {
    open: string
    close: string
    workingDays: string[]
  }
  coolers: Array<{
    id: string
    code: string
    brand: string
    model: string
    capacity: number
    installDate: string
    lastServiceDate?: string
    status: 'working' | 'needs_repair' | 'out_of_order'
  }>
  competitorInfo: {
    brands: string[]
    lastSeen: string
    notes: string
  }
  specialInstructions?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface CustomerVisitHistory {
  id: string
  customerId: string
  visitDate: string
  visitType: string
  purpose: string
  duration: number
  orderValue: number
  paymentCollected: number
  notes: string
  salesPersonName: string
}

interface CustomersState {
  customers: Customer[]
  visitHistory: CustomerVisitHistory[]
  selectedCustomer: Customer | null
  nearbyCustomers: Customer[]
  loading: boolean
  error: string | null
  filters: {
    vipSegment?: string
    type?: string
    routeId?: string
    salesPersonId?: string
    city?: string
    isActive?: boolean
  }
}

const initialState: CustomersState = {
  customers: [],
  visitHistory: [],
  selectedCustomer: null,
  nearbyCustomers: [],
  loading: false,
  error: null,
  filters: {},
}

export const fetchCustomers = createAsyncThunk(
  'customers/fetchCustomers',
  async (params?: {
    vipSegment?: string
    type?: string
    routeId?: string
    salesPersonId?: string
    city?: string
    isActive?: boolean
    latitude?: number
    longitude?: number
    radius?: number
  }) => {
    const response = await api.get('/api/customers', { params })
    return response.data
  }
)

export const createCustomer = createAsyncThunk(
  'customers/createCustomer',
  async (customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalOrders' | 'totalRevenue' | 'averageOrderValue'>) => {
    const response = await api.post('/api/customers', customerData)
    return response.data
  }
)

export const updateCustomer = createAsyncThunk(
  'customers/updateCustomer',
  async ({ id, ...updateData }: Partial<Customer> & { id: string }) => {
    const response = await api.put(`/api/customers/${id}`, updateData)
    return response.data
  }
)

export const fetchCustomerVisitHistory = createAsyncThunk(
  'customers/fetchVisitHistory',
  async (customerId: string) => {
    const response = await api.get(`/api/customers/${customerId}/visit-history`)
    return response.data
  }
)

export const fetchNearbyCustomers = createAsyncThunk(
  'customers/fetchNearbyCustomers',
  async (params: {
    latitude: number
    longitude: number
    radius: number
    salesPersonId?: string
  }) => {
    const response = await api.get('/api/customers/nearby', { params })
    return response.data
  }
)

export const updateCustomerVipSegment = createAsyncThunk(
  'customers/updateVipSegment',
  async (params: {
    customerId: string
    vipSegment: 'silver' | 'gold' | 'platinum'
    reason: string
  }) => {
    const response = await api.put(`/api/customers/${params.customerId}/vip-segment`, params)
    return response.data
  }
)

export const addCustomerCooler = createAsyncThunk(
  'customers/addCooler',
  async (params: {
    customerId: string
    coolerData: {
      code: string
      brand: string
      model: string
      capacity: number
      installDate: string
    }
  }) => {
    const response = await api.post(`/api/customers/${params.customerId}/coolers`, params.coolerData)
    return response.data
  }
)

const customersSlice = createSlice({
  name: 'customers',
  initialState,
  reducers: {
    setSelectedCustomer: (state, action) => {
      state.selectedCustomer = action.payload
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
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.customers.push(action.payload)
      })
      .addCase(updateCustomer.fulfilled, (state, action) => {
        const index = state.customers.findIndex(customer => customer.id === action.payload.id)
        if (index !== -1) {
          state.customers[index] = action.payload
        }
      })
      .addCase(fetchCustomerVisitHistory.fulfilled, (state, action) => {
        state.visitHistory = action.payload
      })
      .addCase(fetchNearbyCustomers.fulfilled, (state, action) => {
        state.nearbyCustomers = action.payload
      })
      .addCase(updateCustomerVipSegment.fulfilled, (state, action) => {
        const index = state.customers.findIndex(customer => customer.id === action.payload.id)
        if (index !== -1) {
          state.customers[index] = action.payload
        }
      })
      .addCase(addCustomerCooler.fulfilled, (state, action) => {
        const customer = state.customers.find(c => c.id === action.payload.customerId)
        if (customer) {
          customer.coolers.push(action.payload.cooler)
        }
      })
  },
})

export const { setSelectedCustomer, setFilters, clearFilters, clearError } = customersSlice.actions
export default customersSlice.reducer