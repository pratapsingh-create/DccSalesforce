import api from '../../config'
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'


interface DashboardMetrics {
  totalSales: number
  totalOrders: number
  totalCustomers: number
  totalRevenue: number
  salesGrowth: number
  orderGrowth: number
  customerGrowth: number
  revenueGrowth: number
  topProducts: Array<{
    id: string
    name: string
    sales: number
    revenue: number
  }>
  salesByRegion: Array<{
    region: string
    sales: number
    target: number
  }>
  recentOrders: Array<{
    id: string
    customerName: string
    amount: number
    status: string
    date: string
  }>
  salesTrend: Array<{
    date: string
    sales: number
    target: number
  }>
}

interface DashboardState {
  metrics: DashboardMetrics | null
  loading: boolean
  error: string | null
  dateRange: {
    startDate: string
    endDate: string
  }
}

const initialState: DashboardState = {
  metrics: null,
  loading: false,
  error: null,
  dateRange: {
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  },
}

export const fetchDashboardMetrics = createAsyncThunk(
  'dashboard/fetchMetrics',
  async (params: { startDate: string; endDate: string; userId?: string; role?: string }) => {
    const response = await api.get('/api/dashboard/metrics', { params })
    return response.data
  }
)

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setDateRange: (state, action) => {
      state.dateRange = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardMetrics.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchDashboardMetrics.fulfilled, (state, action) => {
        state.loading = false
        state.metrics = action.payload
      })
      .addCase(fetchDashboardMetrics.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch dashboard metrics'
      })
  },
})

export const { setDateRange, clearError } = dashboardSlice.actions
export default dashboardSlice.reducer