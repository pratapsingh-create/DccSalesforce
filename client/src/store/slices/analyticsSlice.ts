import api from '../../config'
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

interface AnalyticsMetric {
  id: string
  name: string
  value: number
  previousValue: number
  changePercentage: number
  trend: 'up' | 'down' | 'stable'
  period: string
  category: 'sales' | 'inventory' | 'customer' | 'financial' | 'operational'
}

interface CustomReport {
  id: string
  name: string
  description: string
  reportType: 'table' | 'chart' | 'dashboard'
  dataSource: string
  filters: Record<string, any>
  columns: Array<{
    field: string
    label: string
    type: 'string' | 'number' | 'date' | 'currency'
    aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max'
  }>
  chartConfig?: {
    type: 'line' | 'bar' | 'pie' | 'doughnut' | 'area' | 'scatter'
    xAxis: string
    yAxis: string
    groupBy?: string
  }
  schedule?: {
    frequency: 'daily' | 'weekly' | 'monthly'
    time: string
    recipients: string[]
  }
  createdBy: string
  createdAt: string
  lastRun?: string
}

interface PredictiveAnalytics {
  id: string
  type: 'sales_forecast' | 'demand_forecast' | 'churn_prediction' | 'inventory_optimization'
  model: string
  accuracy: number
  predictions: Array<{
    period: string
    predictedValue: number
    confidence: number
    factors: Record<string, number>
  }>
  lastUpdated: string
  nextUpdate: string
}

interface BusinessIntelligence {
  id: string
  category: 'performance' | 'trends' | 'opportunities' | 'risks'
  title: string
  description: string
  insights: string[]
  recommendations: string[]
  impact: 'high' | 'medium' | 'low'
  confidence: number
  dataPoints: Record<string, any>
  generatedAt: string
}

interface AnalyticsState {
  metrics: AnalyticsMetric[]
  customReports: CustomReport[]
  predictiveAnalytics: PredictiveAnalytics[]
  businessIntelligence: BusinessIntelligence[]
  selectedReport: CustomReport | null
  reportData: any[]
  loading: boolean
  error: string | null
  dateRange: {
    startDate: string
    endDate: string
  }
  filters: Record<string, any>
}

const initialState: AnalyticsState = {
  metrics: [],
  customReports: [],
  predictiveAnalytics: [],
  businessIntelligence: [],
  selectedReport: null,
  reportData: [],
  loading: false,
  error: null,
  dateRange: {
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  },
  filters: {},
}

export const fetchAnalyticsMetrics = createAsyncThunk(
  'analytics/fetchMetrics',
  async (params?: {
    category?: string
    period?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/analytics/metrics', { params })
    return response.data
  }
)

export const fetchCustomReports = createAsyncThunk(
  'analytics/fetchCustomReports',
  async (params?: { createdBy?: string; reportType?: string }) => {
    const response = await axios.get('/api/analytics/custom-reports', { params })
    return response.data
  }
)

export const createCustomReport = createAsyncThunk(
  'analytics/createCustomReport',
  async (reportData: Omit<CustomReport, 'id' | 'createdAt' | 'lastRun'>) => {
    const response = await axios.post('/api/analytics/custom-reports', reportData)
    return response.data
  }
)

export const runCustomReport = createAsyncThunk(
  'analytics/runCustomReport',
  async (params: {
    reportId: string
    filters?: Record<string, any>
    dateRange?: { start: string; end: string }
  }) => {
    const response = await axios.post(`/api/analytics/custom-reports/${params.reportId}/run`, params)
    return response.data
  }
)

export const exportReport = createAsyncThunk(
  'analytics/exportReport',
  async (params: {
    reportId: string
    format: 'pdf' | 'excel' | 'csv'
    filters?: Record<string, any>
  }) => {
    const response = await axios.post(
      `/api/analytics/custom-reports/${params.reportId}/export`,
      params,
      { responseType: 'blob' }
    )
    return response.data
  }
)

export const fetchPredictiveAnalytics = createAsyncThunk(
  'analytics/fetchPredictiveAnalytics',
  async (type?: string) => {
    const response = await axios.get('/api/analytics/predictive', {
      params: { type }
    })
    return response.data
  }
)

export const generatePrediction = createAsyncThunk(
  'analytics/generatePrediction',
  async (params: {
    type: 'sales_forecast' | 'demand_forecast' | 'churn_prediction' | 'inventory_optimization'
    period: number
    filters?: Record<string, any>
  }) => {
    const response = await axios.post('/api/analytics/predictive/generate', params)
    return response.data
  }
)

export const fetchBusinessIntelligence = createAsyncThunk(
  'analytics/fetchBusinessIntelligence',
  async (params?: {
    category?: string
    impact?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await axios.get('/api/analytics/business-intelligence', { params })
    return response.data
  }
)

export const generateInsights = createAsyncThunk(
  'analytics/generateInsights',
  async (params: {
    dataSource: string
    analysisType: 'performance' | 'trends' | 'opportunities' | 'risks'
    filters?: Record<string, any>
  }) => {
    const response = await axios.post('/api/analytics/business-intelligence/generate', params)
    return response.data
  }
)

export const scheduleReport = createAsyncThunk(
  'analytics/scheduleReport',
  async (params: {
    reportId: string
    schedule: {
      frequency: 'daily' | 'weekly' | 'monthly'
      time: string
      recipients: string[]
    }
  }) => {
    const response = await axios.post(`/api/analytics/custom-reports/${params.reportId}/schedule`, params.schedule)
    return response.data
  }
)

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    setSelectedReport: (state, action) => {
      state.selectedReport = action.payload
    },
    setDateRange: (state, action) => {
      state.dateRange = action.payload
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
      .addCase(fetchAnalyticsMetrics.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchAnalyticsMetrics.fulfilled, (state, action) => {
        state.loading = false
        state.metrics = action.payload
      })
      .addCase(fetchAnalyticsMetrics.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch analytics metrics'
      })
      .addCase(fetchCustomReports.fulfilled, (state, action) => {
        state.customReports = action.payload
      })
      .addCase(createCustomReport.fulfilled, (state, action) => {
        state.customReports.push(action.payload)
      })
      .addCase(runCustomReport.fulfilled, (state, action) => {
        state.reportData = action.payload.data
        const report = state.customReports.find(r => r.id === action.payload.reportId)
        if (report) {
          report.lastRun = new Date().toISOString()
        }
      })
      .addCase(fetchPredictiveAnalytics.fulfilled, (state, action) => {
        state.predictiveAnalytics = action.payload
      })
      .addCase(generatePrediction.fulfilled, (state, action) => {
        const index = state.predictiveAnalytics.findIndex(p => p.type === action.payload.type)
        if (index !== -1) {
          state.predictiveAnalytics[index] = action.payload
        } else {
          state.predictiveAnalytics.push(action.payload)
        }
      })
      .addCase(fetchBusinessIntelligence.fulfilled, (state, action) => {
        state.businessIntelligence = action.payload
      })
      .addCase(generateInsights.fulfilled, (state, action) => {
        state.businessIntelligence.unshift(action.payload)
      })
  },
})

export const {
  setSelectedReport,
  setDateRange,
  setFilters,
  clearFilters,
  clearError,
} = analyticsSlice.actions

export default analyticsSlice.reducer