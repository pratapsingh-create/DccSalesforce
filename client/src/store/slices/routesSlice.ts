import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface RoutePoint {
  id: string
  customerId: string
  customerName: string
  address: string
  latitude: number
  longitude: number
  estimatedTime: number
  visitOrder: number
  visitType: 'sales' | 'collection' | 'service' | 'delivery'
  isCompleted: boolean
  actualArrivalTime?: string
  actualDepartureTime?: string
  notes?: string
}

interface OptimizedRoute {
  id: string
  routeId: string
  routeName: string
  salesPersonId: string
  salesPersonName: string
  planDate: string
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled'
  startLocation: {
    latitude: number
    longitude: number
    address: string
  }
  endLocation: {
    latitude: number
    longitude: number
    address: string
  }
  points: RoutePoint[]
  totalDistance: number
  estimatedDuration: number
  actualDistance?: number
  actualDuration?: number
  startTime?: string
  endTime?: string
  createdAt: string
  updatedAt: string
}

interface Vehicle {
  id: string
  vehicleNumber: string
  type: 'van' | 'truck' | 'bike' | 'car'
  capacity: number
  currentLocation?: {
    latitude: number
    longitude: number
    timestamp: string
  }
  assignedTo?: string
  assignedToName?: string
  status: 'available' | 'in_use' | 'maintenance' | 'out_of_service'
  fuelLevel?: number
  lastServiceDate?: string
  nextServiceDue?: string
  insuranceExpiry?: string
  registrationExpiry?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface DeliverySchedule {
  id: string
  orderId: string
  orderNumber: string
  customerId: string
  customerName: string
  customerAddress: string
  customerLatitude: number
  customerLongitude: number
  scheduledDate: string
  scheduledTimeSlot: string
  assignedVehicleId?: string
  assignedDriverId?: string
  driverName?: string
  status: 'scheduled' | 'dispatched' | 'in_transit' | 'delivered' | 'failed' | 'rescheduled'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  deliveryInstructions?: string
  actualDeliveryTime?: string
  deliveryProof?: string
  customerSignature?: string
  failureReason?: string
  rescheduledDate?: string
  createdAt: string
  updatedAt: string
}

interface GPSTracking {
  id: string
  userId: string
  userName: string
  vehicleId?: string
  latitude: number
  longitude: number
  accuracy: number
  speed: number
  heading: number
  timestamp: string
  address?: string
  activity: 'stationary' | 'moving' | 'visit' | 'break'
  batteryLevel?: number
  isOnline: boolean
}

interface RoutesState {
  optimizedRoutes: OptimizedRoute[]
  vehicles: Vehicle[]
  deliverySchedules: DeliverySchedule[]
  gpsTracking: GPSTracking[]
  selectedRoute: OptimizedRoute | null
  selectedVehicle: Vehicle | null
  loading: boolean
  error: string | null
  mapCenter: {
    latitude: number
    longitude: number
  }
  filters: {
    status?: string
    salesPersonId?: string
    vehicleId?: string
    dateRange?: { start: string; end: string }
  }
}

const initialState: RoutesState = {
  optimizedRoutes: [],
  vehicles: [],
  deliverySchedules: [],
  gpsTracking: [],
  selectedRoute: null,
  selectedVehicle: null,
  loading: false,
  error: null,
  mapCenter: {
    latitude: 40.7128,
    longitude: -74.0060, // Default to New York
  },
  filters: {},
}

export const fetchOptimizedRoutes = createAsyncThunk(
  'routes/fetchOptimizedRoutes',
  async (params?: {
    status?: string
    salesPersonId?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/routes/optimized', { params })
    return response.data
  }
)

export const optimizeRoute = createAsyncThunk(
  'routes/optimizeRoute',
  async (params: {
    routeId: string
    salesPersonId: string
    planDate: string
    customerIds: string[]
    startLocation: { latitude: number; longitude: number; address: string }
    endLocation?: { latitude: number; longitude: number; address: string }
  }) => {
    const response = await api.post('/api/routes/optimize', params)
    return response.data
  }
)

export const updateRouteProgress = createAsyncThunk(
  'routes/updateProgress',
  async (params: {
    routeId: string
    pointId: string
    status: 'arrived' | 'departed' | 'completed'
    latitude?: number
    longitude?: number
    notes?: string
  }) => {
    const response = await api.put(`/api/routes/${params.routeId}/progress`, params)
    return response.data
  }
)

export const fetchVehicles = createAsyncThunk(
  'routes/fetchVehicles',
  async (params?: { status?: string; assignedTo?: string }) => {
    const response = await api.get('/api/routes/vehicles', { params })
    return response.data
  }
)

export const assignVehicle = createAsyncThunk(
  'routes/assignVehicle',
  async (params: { vehicleId: string; userId: string; routeId?: string }) => {
    const response = await api.post('/api/routes/vehicles/assign', params)
    return response.data
  }
)

export const fetchDeliverySchedules = createAsyncThunk(
  'routes/fetchDeliverySchedules',
  async (params?: {
    status?: string
    driverId?: string
    vehicleId?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/routes/deliveries', { params })
    return response.data
  }
)

export const scheduleDelivery = createAsyncThunk(
  'routes/scheduleDelivery',
  async (deliveryData: Omit<DeliverySchedule, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/routes/deliveries', deliveryData)
    return response.data
  }
)

export const updateDeliveryStatus = createAsyncThunk(
  'routes/updateDeliveryStatus',
  async (params: {
    deliveryId: string
    status: DeliverySchedule['status']
    latitude?: number
    longitude?: number
    deliveryProof?: string
    customerSignature?: string
    failureReason?: string
    rescheduledDate?: string
  }) => {
    const response = await api.put(`/api/routes/deliveries/${params.deliveryId}`, params)
    return response.data
  }
)

export const fetchGPSTracking = createAsyncThunk(
  'routes/fetchGPSTracking',
  async (params?: { userId?: string; vehicleId?: string; timeRange?: number }) => {
    const response = await api.get('/api/routes/gps-tracking', { params })
    return response.data
  }
)

export const updateGPSLocation = createAsyncThunk(
  'routes/updateGPSLocation',
  async (locationData: Omit<GPSTracking, 'id' | 'timestamp'>) => {
    const response = await api.post('/api/routes/gps-tracking', locationData)
    return response.data
  }
)

const routesSlice = createSlice({
  name: 'routes',
  initialState,
  reducers: {
    setSelectedRoute: (state, action) => {
      state.selectedRoute = action.payload
    },
    setSelectedVehicle: (state, action) => {
      state.selectedVehicle = action.payload
    },
    setMapCenter: (state, action) => {
      state.mapCenter = action.payload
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
    updateLiveTracking: (state, action) => {
      const trackingData = action.payload
      const existingIndex = state.gpsTracking.findIndex(
        tracking => tracking.userId === trackingData.userId
      )
      if (existingIndex !== -1) {
        state.gpsTracking[existingIndex] = trackingData
      } else {
        state.gpsTracking.push(trackingData)
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOptimizedRoutes.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchOptimizedRoutes.fulfilled, (state, action) => {
        state.loading = false
        state.optimizedRoutes = action.payload
      })
      .addCase(fetchOptimizedRoutes.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch routes'
      })
      .addCase(optimizeRoute.fulfilled, (state, action) => {
        state.optimizedRoutes.unshift(action.payload)
      })
      .addCase(updateRouteProgress.fulfilled, (state, action) => {
        const index = state.optimizedRoutes.findIndex(route => route.id === action.payload.id)
        if (index !== -1) {
          state.optimizedRoutes[index] = action.payload
        }
      })
      .addCase(fetchVehicles.fulfilled, (state, action) => {
        state.vehicles = action.payload
      })
      .addCase(assignVehicle.fulfilled, (state, action) => {
        const index = state.vehicles.findIndex(vehicle => vehicle.id === action.payload.id)
        if (index !== -1) {
          state.vehicles[index] = action.payload
        }
      })
      .addCase(fetchDeliverySchedules.fulfilled, (state, action) => {
        state.deliverySchedules = action.payload
      })
      .addCase(scheduleDelivery.fulfilled, (state, action) => {
        state.deliverySchedules.unshift(action.payload)
      })
      .addCase(updateDeliveryStatus.fulfilled, (state, action) => {
        const index = state.deliverySchedules.findIndex(delivery => delivery.id === action.payload.id)
        if (index !== -1) {
          state.deliverySchedules[index] = action.payload
        }
      })
      .addCase(fetchGPSTracking.fulfilled, (state, action) => {
        state.gpsTracking = action.payload
      })
      .addCase(updateGPSLocation.fulfilled, (state, action) => {
        const existingIndex = state.gpsTracking.findIndex(
          tracking => tracking.userId === action.payload.userId
        )
        if (existingIndex !== -1) {
          state.gpsTracking[existingIndex] = action.payload
        } else {
          state.gpsTracking.push(action.payload)
        }
      })
  },
})

export const {
  setSelectedRoute,
  setSelectedVehicle,
  setMapCenter,
  setFilters,
  clearFilters,
  clearError,
  updateLiveTracking,
} = routesSlice.actions

export default routesSlice.reducer