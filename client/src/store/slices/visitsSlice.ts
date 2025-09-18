import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface VisitActivity {
  id: string
  type: 'start_visit' | 'scan_cooler' | 'survey' | 'delivery' | 'payment' | 'end_visit'
  timestamp: string
  data?: Record<string, any>
  location?: {
    latitude: number
    longitude: number
  }
  images?: string[]
  notes?: string
}

interface CoolerScan {
  id: string
  coolerId: string
  coolerCode: string
  temperature: number
  isWorking: boolean
  issues: string[]
  images: string[]
  location: {
    latitude: number
    longitude: number
  }
  scannedAt: string
}

interface Visit {
  id: string
  customerId: string
  customerName: string
  customerVipSegment: 'silver' | 'gold' | 'platinum'
  routeId: string
  salesPersonId: string
  salesPersonName: string
  visitType: 'planned' | 'unplanned'
  purpose: 'sales' | 'collection' | 'service' | 'survey' | 'delivery' | 'audit'
  status: 'planned' | 'started' | 'in_progress' | 'completed' | 'cancelled'
  startTime?: string
  endTime?: string
  duration?: number
  startLocation?: {
    latitude: number
    longitude: number
  }
  endLocation?: {
    latitude: number
    longitude: number
  }
  activities: VisitActivity[]
  coolerScans: CoolerScan[]
  surveyResponses: string[]
  ordersCreated: string[]
  paymentsCollected: string[]
  totalOrderValue: number
  totalPaymentCollected: number
  visitNotes?: string
  customerFeedback?: string
  nextVisitDate?: string
  createdAt: string
  updatedAt: string
}

interface VisitsState {
  visits: Visit[]
  activeVisit: Visit | null
  selectedVisit: Visit | null
  loading: boolean
  error: string | null
  filters: {
    status?: string
    salesPersonId?: string
    customerId?: string
    routeId?: string
    visitType?: string
    dateRange?: { start: string; end: string }
  }
}

const initialState: VisitsState = {
  visits: [],
  activeVisit: null,
  selectedVisit: null,
  loading: false,
  error: null,
  filters: {},
}

export const fetchVisits = createAsyncThunk(
  'visits/fetchVisits',
  async (params?: {
    status?: string
    salesPersonId?: string
    customerId?: string
    routeId?: string
    visitType?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/visits', { params })
    return response.data
  }
)

export const startVisit = createAsyncThunk(
  'visits/startVisit',
  async (visitData: {
    customerId: string
    routeId: string
    visitType: 'planned' | 'unplanned'
    purpose: string
    location: { latitude: number; longitude: number }
  }) => {
    const response = await api.post('/api/visits/start', visitData)
    return response.data
  }
)

export const addVisitActivity = createAsyncThunk(
  'visits/addActivity',
  async (params: {
    visitId: string
    activity: Omit<VisitActivity, 'id' | 'timestamp'>
  }) => {
    const response = await api.post(`/api/visits/${params.visitId}/activities`, params.activity)
    return response.data
  }
)

export const scanCooler = createAsyncThunk(
  'visits/scanCooler',
  async (params: {
    visitId: string
    coolerData: Omit<CoolerScan, 'id' | 'scannedAt'>
  }) => {
    const response = await api.post(`/api/visits/${params.visitId}/cooler-scan`, params.coolerData)
    return response.data
  }
)

export const endVisit = createAsyncThunk(
  'visits/endVisit',
  async (params: {
    visitId: string
    endLocation: { latitude: number; longitude: number }
    visitNotes?: string
    customerFeedback?: string
    nextVisitDate?: string
  }) => {
    const response = await api.post(`/api/visits/${params.visitId}/end`, params)
    return response.data
  }
)

export const updateVisit = createAsyncThunk(
  'visits/updateVisit',
  async ({ id, ...updateData }: Partial<Visit> & { id: string }) => {
    const response = await api.put(`/api/visits/${id}`, updateData)
    return response.data
  }
)

const visitsSlice = createSlice({
  name: 'visits',
  initialState,
  reducers: {
    setActiveVisit: (state, action) => {
      state.activeVisit = action.payload
    },
    setSelectedVisit: (state, action) => {
      state.selectedVisit = action.payload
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
    updateActiveVisitActivity: (state, action) => {
      if (state.activeVisit) {
        state.activeVisit.activities.push(action.payload)
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVisits.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchVisits.fulfilled, (state, action) => {
        state.loading = false
        state.visits = action.payload
      })
      .addCase(fetchVisits.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch visits'
      })
      .addCase(startVisit.fulfilled, (state, action) => {
        state.visits.unshift(action.payload)
        state.activeVisit = action.payload
      })
      .addCase(addVisitActivity.fulfilled, (state, action) => {
        const visit = state.visits.find(v => v.id === action.payload.visitId)
        if (visit) {
          visit.activities.push(action.payload.activity)
        }
        if (state.activeVisit && state.activeVisit.id === action.payload.visitId) {
          state.activeVisit.activities.push(action.payload.activity)
        }
      })
      .addCase(scanCooler.fulfilled, (state, action) => {
        const visit = state.visits.find(v => v.id === action.payload.visitId)
        if (visit) {
          visit.coolerScans.push(action.payload.coolerScan)
        }
        if (state.activeVisit && state.activeVisit.id === action.payload.visitId) {
          state.activeVisit.coolerScans.push(action.payload.coolerScan)
        }
      })
      .addCase(endVisit.fulfilled, (state, action) => {
        const index = state.visits.findIndex(visit => visit.id === action.payload.id)
        if (index !== -1) {
          state.visits[index] = action.payload
        }
        if (state.activeVisit && state.activeVisit.id === action.payload.id) {
          state.activeVisit = null
        }
      })
      .addCase(updateVisit.fulfilled, (state, action) => {
        const index = state.visits.findIndex(visit => visit.id === action.payload.id)
        if (index !== -1) {
          state.visits[index] = action.payload
        }
      })
  },
})

export const {
  setActiveVisit,
  setSelectedVisit,
  setFilters,
  clearFilters,
  clearError,
  updateActiveVisitActivity,
} = visitsSlice.actions

export default visitsSlice.reducer