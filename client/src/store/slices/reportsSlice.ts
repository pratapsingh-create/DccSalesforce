import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface ReportData {
  id: string
  name: string
  type: 'sales' | 'inventory' | 'customer' | 'financial' | 'performance'
  data: any[]
  generatedAt: string
  parameters: Record<string, any>
}

interface ReportsState {
  reports: ReportData[]
  availableReports: Array<{
    id: string
    name: string
    description: string
    type: string
    parameters: Array<{
      name: string
      type: string
      required: boolean
      options?: string[]
    }>
  }>
  loading: boolean
  error: string | null
}

const initialState: ReportsState = {
  reports: [],
  availableReports: [
    {
      id: 'sales-summary',
      name: 'Sales Summary Report',
      description: 'Comprehensive sales performance analysis',
      type: 'sales',
      parameters: [
        { name: 'dateFrom', type: 'date', required: true },
        { name: 'dateTo', type: 'date', required: true },
        { name: 'salesPersonId', type: 'select', required: false },
        { name: 'territory', type: 'select', required: false },
      ]
    },
    {
      id: 'inventory-status',
      name: 'Inventory Status Report',
      description: 'Current stock levels and movements',
      type: 'inventory',
      parameters: [
        { name: 'locationId', type: 'select', required: false },
        { name: 'category', type: 'select', required: false },
        { name: 'lowStockOnly', type: 'boolean', required: false },
      ]
    },
    {
      id: 'customer-analysis',
      name: 'Customer Analysis Report',
      description: 'Customer behavior and performance metrics',
      type: 'customer',
      parameters: [
        { name: 'dateFrom', type: 'date', required: true },
        { name: 'dateTo', type: 'date', required: true },
        { name: 'customerType', type: 'select', required: false },
        { name: 'territory', type: 'select', required: false },
      ]
    },
    {
      id: 'financial-summary',
      name: 'Financial Summary Report',
      description: 'Revenue, collections, and outstanding analysis',
      type: 'financial',
      parameters: [
        { name: 'dateFrom', type: 'date', required: true },
        { name: 'dateTo', type: 'date', required: true },
        { name: 'includeProjections', type: 'boolean', required: false },
      ]
    },
    {
      id: 'performance-dashboard',
      name: 'Performance Dashboard',
      description: 'KPI and target achievement analysis',
      type: 'performance',
      parameters: [
        { name: 'period', type: 'select', required: true, options: ['monthly', 'quarterly', 'yearly'] },
        { name: 'year', type: 'number', required: true },
        { name: 'month', type: 'number', required: false },
        { name: 'salesPersonId', type: 'select', required: false },
      ]
    }
  ],
  loading: false,
  error: null,
}

export const generateReport = createAsyncThunk(
  'reports/generateReport',
  async (params: { reportId: string; parameters: Record<string, any> }) => {
    const response = await api.post('/api/reports/generate', params)
    return response.data
  }
)

export const fetchReports = createAsyncThunk(
  'reports/fetchReports',
  async (params?: { type?: string; dateFrom?: string; dateTo?: string }) => {
    const response = await api.get('/api/reports', { params })
    return response.data
  }
)

export const exportReport = createAsyncThunk(
  'reports/exportReport',
  async (params: { reportId: string; format: 'pdf' | 'excel' | 'csv' }) => {
    const response = await api.post(`/api/reports/${params.reportId}/export`, 
      { format: params.format },
      { responseType: 'blob' }
    )
    return response.data
  }
)

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    removeReport: (state, action) => {
      state.reports = state.reports.filter(report => report.id !== action.payload)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateReport.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(generateReport.fulfilled, (state, action) => {
        state.loading = false
        state.reports.unshift(action.payload)
      })
      .addCase(generateReport.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to generate report'
      })
      .addCase(fetchReports.fulfilled, (state, action) => {
        state.reports = action.payload
      })
  },
})

export const { clearError, removeReport } = reportsSlice.actions
export default reportsSlice.reducer