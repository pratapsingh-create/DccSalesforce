import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface SurveyField {
  id: string
  type: 'text' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'number' | 'date' | 'rating' | 'image' | 'signature'
  label: string
  placeholder?: string
  required: boolean
  options?: string[]
  validation?: {
    min?: number
    max?: number
    pattern?: string
  }
  order: number
}

interface Survey {
  id: string
  title: string
  description: string
  category: 'cooler_inspection' | 'customer_feedback' | 'outlet_audit' | 'competitor_analysis' | 'brand_visibility' | 'general'
  targetRoles: string[]
  fields: SurveyField[]
  isActive: boolean
  isPublished: boolean
  createdBy: string
  createdByName: string
  publishedAt?: string
  expiresAt?: string
  responseCount: number
  createdAt: string
  updatedAt: string
}

interface SurveyResponse {
  id: string
  surveyId: string
  surveyTitle: string
  customerId?: string
  customerName?: string
  visitId?: string
  respondentId: string
  respondentName: string
  responses: Record<string, any>
  location?: {
    latitude: number
    longitude: number
  }
  images?: string[]
  signature?: string
  submittedAt: string
  status: 'draft' | 'submitted' | 'reviewed'
  reviewedBy?: string
  reviewedAt?: string
  notes?: string
}

interface SurveysState {
  surveys: Survey[]
  responses: SurveyResponse[]
  selectedSurvey: Survey | null
  selectedResponse: SurveyResponse | null
  loading: boolean
  error: string | null
  filters: {
    category?: string
    status?: string
    targetRole?: string
    dateRange?: { start: string; end: string }
  }
}

const initialState: SurveysState = {
  surveys: [],
  responses: [],
  selectedSurvey: null,
  selectedResponse: null,
  loading: false,
  error: null,
  filters: {},
}

export const fetchSurveys = createAsyncThunk(
  'surveys/fetchSurveys',
  async (params?: {
    category?: string
    targetRole?: string
    isActive?: boolean
    isPublished?: boolean
  }) => {
    const response = await api.get('/api/surveys', { params })
    return response.data
  }
)

export const createSurvey = createAsyncThunk(
  'surveys/createSurvey',
  async (surveyData: Omit<Survey, 'id' | 'createdAt' | 'updatedAt' | 'responseCount'>) => {
    const response = await api.post('/api/surveys', surveyData)
    return response.data
  }
)

export const updateSurvey = createAsyncThunk(
  'surveys/updateSurvey',
  async ({ id, ...updateData }: Partial<Survey> & { id: string }) => {
    const response = await api.put(`/api/surveys/${id}`, updateData)
    return response.data
  }
)

export const publishSurvey = createAsyncThunk(
  'surveys/publishSurvey',
  async (surveyId: string) => {
    const response = await api.post(`/api/surveys/${surveyId}/publish`)
    return response.data
  }
)

export const fetchSurveyResponses = createAsyncThunk(
  'surveys/fetchResponses',
  async (params?: {
    surveyId?: string
    respondentId?: string
    customerId?: string
    status?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/surveys/responses', { params })
    return response.data
  }
)

export const submitSurveyResponse = createAsyncThunk(
  'surveys/submitResponse',
  async (responseData: Omit<SurveyResponse, 'id' | 'submittedAt' | 'status'>) => {
    const response = await api.post('/api/surveys/responses', responseData)
    return response.data
  }
)

export const reviewSurveyResponse = createAsyncThunk(
  'surveys/reviewResponse',
  async (params: {
    responseId: string
    status: 'reviewed'
    notes?: string
  }) => {
    const response = await api.put(`/api/surveys/responses/${params.responseId}/review`, params)
    return response.data
  }
)

const surveysSlice = createSlice({
  name: 'surveys',
  initialState,
  reducers: {
    setSelectedSurvey: (state, action) => {
      state.selectedSurvey = action.payload
    },
    setSelectedResponse: (state, action) => {
      state.selectedResponse = action.payload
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
      .addCase(fetchSurveys.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchSurveys.fulfilled, (state, action) => {
        state.loading = false
        state.surveys = action.payload
      })
      .addCase(fetchSurveys.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch surveys'
      })
      .addCase(createSurvey.fulfilled, (state, action) => {
        state.surveys.push(action.payload)
      })
      .addCase(updateSurvey.fulfilled, (state, action) => {
        const index = state.surveys.findIndex(survey => survey.id === action.payload.id)
        if (index !== -1) {
          state.surveys[index] = action.payload
        }
      })
      .addCase(publishSurvey.fulfilled, (state, action) => {
        const index = state.surveys.findIndex(survey => survey.id === action.payload.id)
        if (index !== -1) {
          state.surveys[index] = action.payload
        }
      })
      .addCase(fetchSurveyResponses.fulfilled, (state, action) => {
        state.responses = action.payload
      })
      .addCase(submitSurveyResponse.fulfilled, (state, action) => {
        state.responses.unshift(action.payload)
      })
      .addCase(reviewSurveyResponse.fulfilled, (state, action) => {
        const index = state.responses.findIndex(response => response.id === action.payload.id)
        if (index !== -1) {
          state.responses[index] = action.payload
        }
      })
  },
})

export const { setSelectedSurvey, setSelectedResponse, setFilters, clearFilters, clearError } = surveysSlice.actions
export default surveysSlice.reducer