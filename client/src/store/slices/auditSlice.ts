import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface AuditLog {
  id: string
  userId: string
  userName: string
  userRole: string
  action: string
  entityType: string
  entityId: string
  entityName?: string
  oldValues?: Record<string, any>
  newValues?: Record<string, any>
  changes?: Array<{
    field: string
    oldValue: any
    newValue: any
  }>
  ipAddress: string
  userAgent: string
  sessionId?: string
  timestamp: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  category: 'authentication' | 'authorization' | 'data_modification' | 'system_access' | 'configuration' | 'security'
  description: string
  metadata?: Record<string, any>
}

interface ComplianceReport {
  id: string
  reportType: 'user_activity' | 'data_changes' | 'security_events' | 'system_access' | 'compliance_summary'
  title: string
  description: string
  generatedBy: string
  generatedByName: string
  generatedAt: string
  dateRange: {
    startDate: string
    endDate: string
  }
  filters: Record<string, any>
  totalRecords: number
  summary: {
    totalActions: number
    uniqueUsers: number
    criticalEvents: number
    securityIncidents: number
    dataModifications: number
  }
  data: AuditLog[]
  exportFormats: string[]
  status: 'generating' | 'completed' | 'failed'
}

interface SecurityEvent {
  id: string
  eventType: 'failed_login' | 'suspicious_activity' | 'unauthorized_access' | 'data_breach' | 'privilege_escalation'
  severity: 'low' | 'medium' | 'high' | 'critical'
  userId?: string
  userName?: string
  ipAddress: string
  userAgent: string
  description: string
  details: Record<string, any>
  status: 'open' | 'investigating' | 'resolved' | 'false_positive'
  assignedTo?: string
  resolvedBy?: string
  resolvedAt?: string
  resolution?: string
  timestamp: string
  relatedAuditLogIds: string[]
}

interface AuditState {
  auditLogs: AuditLog[]
  complianceReports: ComplianceReport[]
  securityEvents: SecurityEvent[]
  selectedAuditLog: AuditLog | null
  selectedReport: ComplianceReport | null
  loading: boolean
  error: string | null
  filters: {
    userId?: string
    action?: string
    entityType?: string
    severity?: string
    category?: string
    dateRange?: { start: string; end: string }
  }
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const initialState: AuditState = {
  auditLogs: [],
  complianceReports: [],
  securityEvents: [],
  selectedAuditLog: null,
  selectedReport: null,
  loading: false,
  error: null,
  filters: {},
  pagination: {
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
  },
}

export const fetchAuditLogs = createAsyncThunk(
  'audit/fetchAuditLogs',
  async (params?: {
    userId?: string
    action?: string
    entityType?: string
    severity?: string
    category?: string
    dateRange?: { start: string; end: string }
    page?: number
    limit?: number
  }) => {
    const response = await api.get('/api/audit/logs', { params })
    return response.data
  }
)

export const createAuditLog = createAsyncThunk(
  'audit/createAuditLog',
  async (auditData: Omit<AuditLog, 'id' | 'timestamp' | 'userName' | 'userRole'>) => {
    const response = await api.post('/api/audit/logs', auditData)
    return response.data
  }
)

export const fetchComplianceReports = createAsyncThunk(
  'audit/fetchComplianceReports',
  async (params?: {
    reportType?: string
    generatedBy?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/audit/compliance-reports', { params })
    return response.data
  }
)

export const generateComplianceReport = createAsyncThunk(
  'audit/generateComplianceReport',
  async (reportData: {
    reportType: string
    title: string
    description: string
    dateRange: { startDate: string; endDate: string }
    filters: Record<string, any>
    exportFormats: string[]
  }) => {
    const response = await api.post('/api/audit/compliance-reports', reportData)
    return response.data
  }
)

export const exportComplianceReport = createAsyncThunk(
  'audit/exportComplianceReport',
  async (params: {
    reportId: string
    format: 'pdf' | 'excel' | 'csv'
  }) => {
    const response = await api.post(
      `/api/audit/compliance-reports/${params.reportId}/export`,
      { format: params.format },
      { responseType: 'blob' }
    )
    return response.data
  }
)

export const fetchSecurityEvents = createAsyncThunk(
  'audit/fetchSecurityEvents',
  async (params?: {
    eventType?: string
    severity?: string
    status?: string
    assignedTo?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/audit/security-events', { params })
    return response.data
  }
)

export const createSecurityEvent = createAsyncThunk(
  'audit/createSecurityEvent',
  async (eventData: Omit<SecurityEvent, 'id' | 'timestamp'>) => {
    const response = await api.post('/api/audit/security-events', eventData)
    return response.data
  }
)

export const updateSecurityEvent = createAsyncThunk(
  'audit/updateSecurityEvent',
  async (params: {
    eventId: string
    status: SecurityEvent['status']
    assignedTo?: string
    resolution?: string
  }) => {
    const response = await api.put(`/api/audit/security-events/${params.eventId}`, params)
    return response.data
  }
)

export const searchAuditLogs = createAsyncThunk(
  'audit/searchAuditLogs',
  async (params: {
    query: string
    filters?: Record<string, any>
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.post('/api/audit/logs/search', params)
    return response.data
  }
)

const auditSlice = createSlice({
  name: 'audit',
  initialState,
  reducers: {
    setSelectedAuditLog: (state, action) => {
      state.selectedAuditLog = action.payload
    },
    setSelectedReport: (state, action) => {
      state.selectedReport = action.payload
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearFilters: (state) => {
      state.filters = {}
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload }
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAuditLogs.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchAuditLogs.fulfilled, (state, action) => {
        state.loading = false
        state.auditLogs = action.payload.logs
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
          totalPages: action.payload.totalPages,
        }
      })
      .addCase(fetchAuditLogs.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch audit logs'
      })
      .addCase(createAuditLog.fulfilled, (state, action) => {
        state.auditLogs.unshift(action.payload)
      })
      .addCase(fetchComplianceReports.fulfilled, (state, action) => {
        state.complianceReports = action.payload
      })
      .addCase(generateComplianceReport.fulfilled, (state, action) => {
        state.complianceReports.unshift(action.payload)
      })
      .addCase(fetchSecurityEvents.fulfilled, (state, action) => {
        state.securityEvents = action.payload
      })
      .addCase(createSecurityEvent.fulfilled, (state, action) => {
        state.securityEvents.unshift(action.payload)
      })
      .addCase(updateSecurityEvent.fulfilled, (state, action) => {
        const index = state.securityEvents.findIndex(event => event.id === action.payload.id)
        if (index !== -1) {
          state.securityEvents[index] = action.payload
        }
      })
      .addCase(searchAuditLogs.fulfilled, (state, action) => {
        state.auditLogs = action.payload.logs
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
          totalPages: action.payload.totalPages,
        }
      })
  },
})

export const {
  setSelectedAuditLog,
  setSelectedReport,
  setFilters,
  clearFilters,
  setPagination,
  clearError,
} = auditSlice.actions

export default auditSlice.reducer