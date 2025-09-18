import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface WorkflowStep {
  id: string
  stepNumber: number
  stepName: string
  assignedRole: string
  assignedUserId?: string
  status: 'pending' | 'approved' | 'rejected' | 'skipped'
  comments?: string
  processedBy?: string
  processedAt?: string
  dueDate?: string
  isRequired: boolean
}

interface ApprovalWorkflow {
  id: string
  workflowType: 'discount_approval' | 'credit_approval' | 'order_adjustment' | 'return_approval' | 'price_change' | 'promotion_approval'
  referenceId: string
  referenceType: string
  referenceNumber: string
  requestedBy: string
  requestedByName: string
  requestDate: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'pending' | 'in_progress' | 'approved' | 'rejected' | 'cancelled'
  currentStep: number
  totalSteps: number
  steps: WorkflowStep[]
  requestData: Record<string, any>
  finalApprovedBy?: string
  finalApprovedAt?: string
  rejectedBy?: string
  rejectedAt?: string
  rejectionReason?: string
  createdAt: string
  updatedAt: string
}

interface WorkflowTemplate {
  id: string
  name: string
  workflowType: string
  description: string
  isActive: boolean
  conditions: {
    minAmount?: number
    maxAmount?: number
    discountPercentage?: number
    roles?: string[]
    territories?: string[]
  }
  steps: Array<{
    stepNumber: number
    stepName: string
    assignedRole: string
    isRequired: boolean
    autoApprove?: boolean
    timeoutHours?: number
  }>
  createdBy: string
  createdAt: string
  updatedAt: string
}

interface WorkflowState {
  workflows: ApprovalWorkflow[]
  templates: WorkflowTemplate[]
  selectedWorkflow: ApprovalWorkflow | null
  pendingApprovals: ApprovalWorkflow[]
  myApprovals: ApprovalWorkflow[]
  loading: boolean
  error: string | null
  filters: {
    workflowType?: string
    status?: string
    priority?: string
    assignedTo?: string
    dateRange?: { start: string; end: string }
  }
}

const initialState: WorkflowState = {
  workflows: [],
  templates: [],
  selectedWorkflow: null,
  pendingApprovals: [],
  myApprovals: [],
  loading: false,
  error: null,
  filters: {},
}

export const fetchWorkflows = createAsyncThunk(
  'workflow/fetchWorkflows',
  async (params?: {
    workflowType?: string
    status?: string
    priority?: string
    assignedTo?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/workflow/approvals', { params })
    return response.data
  }
)

export const createWorkflow = createAsyncThunk(
  'workflow/createWorkflow',
  async (workflowData: {
    workflowType: string
    referenceId: string
    referenceType: string
    referenceNumber: string
    priority: string
    requestData: Record<string, any>
  }) => {
    const response = await api.post('/api/workflow/approvals', workflowData)
    return response.data
  }
)

export const processApproval = createAsyncThunk(
  'workflow/processApproval',
  async (params: {
    workflowId: string
    stepId: string
    action: 'approve' | 'reject' | 'request_info'
    comments?: string
    requestedInfo?: string
  }) => {
    const response = await api.post(`/api/workflow/approvals/${params.workflowId}/process`, params)
    return response.data
  }
)

export const fetchPendingApprovals = createAsyncThunk(
  'workflow/fetchPendingApprovals',
  async (userId?: string) => {
    const response = await api.get('/api/workflow/pending-approvals', {
      params: { userId }
    })
    return response.data
  }
)

export const fetchMyApprovals = createAsyncThunk(
  'workflow/fetchMyApprovals',
  async (params?: {
    status?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/workflow/my-approvals', { params })
    return response.data
  }
)

export const fetchWorkflowTemplates = createAsyncThunk(
  'workflow/fetchTemplates',
  async (workflowType?: string) => {
    const response = await api.get('/api/workflow/templates', {
      params: { workflowType }
    })
    return response.data
  }
)

export const createWorkflowTemplate = createAsyncThunk(
  'workflow/createTemplate',
  async (templateData: Omit<WorkflowTemplate, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/workflow/templates', templateData)
    return response.data
  }
)

export const updateWorkflowTemplate = createAsyncThunk(
  'workflow/updateTemplate',
  async ({ id, ...updateData }: Partial<WorkflowTemplate> & { id: string }) => {
    const response = await api.put(`/api/workflow/templates/${id}`, updateData)
    return response.data
  }
)

export const escalateWorkflow = createAsyncThunk(
  'workflow/escalateWorkflow',
  async (params: {
    workflowId: string
    escalationReason: string
    escalateTo?: string
  }) => {
    const response = await api.post(`/api/workflow/approvals/${params.workflowId}/escalate`, params)
    return response.data
  }
)

export const cancelWorkflow = createAsyncThunk(
  'workflow/cancelWorkflow',
  async (params: {
    workflowId: string
    cancellationReason: string
  }) => {
    const response = await api.post(`/api/workflow/approvals/${params.workflowId}/cancel`, params)
    return response.data
  }
)

const workflowSlice = createSlice({
  name: 'workflow',
  initialState,
  reducers: {
    setSelectedWorkflow: (state, action) => {
      state.selectedWorkflow = action.payload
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
    updateWorkflowStatus: (state, action) => {
      const { workflowId, status, currentStep } = action.payload
      const workflow = state.workflows.find(w => w.id === workflowId)
      if (workflow) {
        workflow.status = status
        workflow.currentStep = currentStep
      }
      
      // Update in pending approvals
      const pendingIndex = state.pendingApprovals.findIndex(w => w.id === workflowId)
      if (pendingIndex !== -1) {
        if (status === 'approved' || status === 'rejected' || status === 'cancelled') {
          state.pendingApprovals.splice(pendingIndex, 1)
        } else {
          state.pendingApprovals[pendingIndex].status = status
          state.pendingApprovals[pendingIndex].currentStep = currentStep
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkflows.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchWorkflows.fulfilled, (state, action) => {
        state.loading = false
        state.workflows = action.payload
      })
      .addCase(fetchWorkflows.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch workflows'
      })
      .addCase(createWorkflow.fulfilled, (state, action) => {
        state.workflows.unshift(action.payload)
        state.pendingApprovals.unshift(action.payload)
      })
      .addCase(processApproval.fulfilled, (state, action) => {
        const index = state.workflows.findIndex(workflow => workflow.id === action.payload.id)
        if (index !== -1) {
          state.workflows[index] = action.payload
        }
        
        const pendingIndex = state.pendingApprovals.findIndex(workflow => workflow.id === action.payload.id)
        if (pendingIndex !== -1) {
          if (action.payload.status === 'approved' || action.payload.status === 'rejected') {
            state.pendingApprovals.splice(pendingIndex, 1)
          } else {
            state.pendingApprovals[pendingIndex] = action.payload
          }
        }
      })
      .addCase(fetchPendingApprovals.fulfilled, (state, action) => {
        state.pendingApprovals = action.payload
      })
      .addCase(fetchMyApprovals.fulfilled, (state, action) => {
        state.myApprovals = action.payload
      })
      .addCase(fetchWorkflowTemplates.fulfilled, (state, action) => {
        state.templates = action.payload
      })
      .addCase(createWorkflowTemplate.fulfilled, (state, action) => {
        state.templates.push(action.payload)
      })
      .addCase(updateWorkflowTemplate.fulfilled, (state, action) => {
        const index = state.templates.findIndex(template => template.id === action.payload.id)
        if (index !== -1) {
          state.templates[index] = action.payload
        }
      })
      .addCase(escalateWorkflow.fulfilled, (state, action) => {
        const index = state.workflows.findIndex(workflow => workflow.id === action.payload.id)
        if (index !== -1) {
          state.workflows[index] = action.payload
        }
      })
      .addCase(cancelWorkflow.fulfilled, (state, action) => {
        const index = state.workflows.findIndex(workflow => workflow.id === action.payload.id)
        if (index !== -1) {
          state.workflows[index] = action.payload
        }
        
        const pendingIndex = state.pendingApprovals.findIndex(workflow => workflow.id === action.payload.id)
        if (pendingIndex !== -1) {
          state.pendingApprovals.splice(pendingIndex, 1)
        }
      })
  },
})

export const {
  setSelectedWorkflow,
  setFilters,
  clearFilters,
  clearError,
  updateWorkflowStatus,
} = workflowSlice.actions

export default workflowSlice.reducer