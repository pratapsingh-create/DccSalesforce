import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import api from '../../config'


interface Company {
  id: string
  name: string
  code: string
  address: string
  city: string
  state: string
  country: string
  zipCode: string
  phoneNumber: string
  email: string
  website?: string
  logo?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface Depot {
  id: string
  companyId: string
  name: string
  code: string
  address: string
  city: string
  state: string
  zipCode: string
  phoneNumber: string
  email: string
  managerId?: string
  supervisorId?: string
  coordinatorId?: string
  latitude?: number
  longitude?: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface Zone {
  id: string
  depotId: string
  name: string
  code: string
  description?: string
  supervisorId?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface Route {
  id: string
  zoneId: string
  depotId: string
  name: string
  code: string
  description?: string
  salesPersonId?: string
  startLocation: string
  endLocation: string
  estimatedDistance: number
  estimatedTime: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface HierarchyState {
  companies: Company[]
  depots: Depot[]
  zones: Zone[]
  routes: Route[]
  selectedCompany: Company | null
  selectedDepot: Depot | null
  selectedZone: Zone | null
  loading: boolean
  error: string | null
}

const initialState: HierarchyState = {
  companies: [],
  depots: [],
  zones: [],
  routes: [],
  selectedCompany: null,
  selectedDepot: null,
  selectedZone: null,
  loading: false,
  error: null,
}

export const fetchCompanies = createAsyncThunk('hierarchy/fetchCompanies', async () => {
  const response = await api.get('/api/hierarchy/companies')
  return response.data
})

export const fetchDepots = createAsyncThunk(
  'hierarchy/fetchDepots',
  async (companyId?: string) => {
    const url = companyId ? `/api/hierarchy/depots?companyId=${companyId}` : '/api/hierarchy/depots'
    const response = await api.get(url)
    return response.data
  }
)

export const fetchZones = createAsyncThunk(
  'hierarchy/fetchZones',
  async (depotId?: string) => {
    const url = depotId ? `/api/hierarchy/zones?depotId=${depotId}` : '/api/hierarchy/zones'
    const response = await api.get(url)
    return response.data
  }
)

export const fetchRoutes = createAsyncThunk(
  'hierarchy/fetchRoutes',
  async (params?: { zoneId?: string; depotId?: string }) => {
    let url = '/api/hierarchy/routes'
    if (params?.zoneId) url += `?zoneId=${params.zoneId}`
    else if (params?.depotId) url += `?depotId=${params.depotId}`
    
    const response = await api.get(url)
    return response.data
  }
)

export const createCompany = createAsyncThunk(
  'hierarchy/createCompany',
  async (companyData: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/hierarchy/companies', companyData)
    return response.data
  }
)

export const createDepot = createAsyncThunk(
  'hierarchy/createDepot',
  async (depotData: Omit<Depot, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/hierarchy/depots', depotData)
    return response.data
  }
)

export const createZone = createAsyncThunk(
  'hierarchy/createZone',
  async (zoneData: Omit<Zone, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/hierarchy/zones', zoneData)
    return response.data
  }
)

export const createRoute = createAsyncThunk(
  'hierarchy/createRoute',
  async (routeData: Omit<Route, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/hierarchy/routes', routeData)
    return response.data
  }
)

const hierarchySlice = createSlice({
  name: 'hierarchy',
  initialState,
  reducers: {
    setSelectedCompany: (state, action: PayloadAction<Company | null>) => {
      state.selectedCompany = action.payload
      state.selectedDepot = null
      state.selectedZone = null
    },
    setSelectedDepot: (state, action: PayloadAction<Depot | null>) => {
      state.selectedDepot = action.payload
      state.selectedZone = null
    },
    setSelectedZone: (state, action: PayloadAction<Zone | null>) => {
      state.selectedZone = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Companies
      .addCase(fetchCompanies.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchCompanies.fulfilled, (state, action) => {
        state.loading = false
        state.companies = action.payload
      })
      .addCase(fetchCompanies.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch companies'
      })
      // Fetch Depots
      .addCase(fetchDepots.fulfilled, (state, action) => {
        state.depots = action.payload
      })
      // Fetch Zones
      .addCase(fetchZones.fulfilled, (state, action) => {
        state.zones = action.payload
      })
      // Fetch Routes
      .addCase(fetchRoutes.fulfilled, (state, action) => {
        state.routes = action.payload
      })
      // Create Company
      .addCase(createCompany.fulfilled, (state, action) => {
        state.companies.push(action.payload)
      })
      // Create Depot
      .addCase(createDepot.fulfilled, (state, action) => {
        state.depots.push(action.payload)
      })
      // Create Zone
      .addCase(createZone.fulfilled, (state, action) => {
        state.zones.push(action.payload)
      })
      // Create Route
      .addCase(createRoute.fulfilled, (state, action) => {
        state.routes.push(action.payload)
      })
  },
})

export const { setSelectedCompany, setSelectedDepot, setSelectedZone, clearError } = hierarchySlice.actions
export default hierarchySlice.reducer