import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface DigitalSignature {
  id: string
  documentId: string
  documentType: 'invoice' | 'order' | 'delivery_note' | 'contract' | 'agreement'
  signatureData: string // Base64 encoded signature image
  signerName: string
  signerEmail?: string
  signerRole: string
  signedAt: string
  ipAddress: string
  deviceInfo: string
  location?: {
    latitude: number
    longitude: number
  }
  isValid: boolean
  verificationHash: string
}

interface SignatureTemplate {
  id: string
  name: string
  documentType: string
  signatureFields: Array<{
    id: string
    label: string
    required: boolean
    position: {
      x: number
      y: number
      width: number
      height: number
    }
    signerRole: string
  }>
  isActive: boolean
  createdAt: string
}

interface SignatureRequest {
  id: string
  documentId: string
  documentType: string
  requestedBy: string
  requestedByName: string
  signers: Array<{
    email: string
    name: string
    role: string
    status: 'pending' | 'signed' | 'declined'
    signedAt?: string
    signatureId?: string
  }>
  status: 'pending' | 'partially_signed' | 'completed' | 'expired' | 'cancelled'
  expiresAt: string
  message?: string
  createdAt: string
  completedAt?: string
}

interface DigitalSignatureState {
  signatures: DigitalSignature[]
  templates: SignatureTemplate[]
  signatureRequests: SignatureRequest[]
  selectedSignature: DigitalSignature | null
  currentSigningSession: {
    documentId: string
    documentType: string
    signerInfo: {
      name: string
      email: string
      role: string
    }
  } | null
  loading: boolean
  error: string | null
}

const initialState: DigitalSignatureState = {
  signatures: [],
  templates: [],
  signatureRequests: [],
  selectedSignature: null,
  currentSigningSession: null,
  loading: false,
  error: null,
}

export const fetchSignatures = createAsyncThunk(
  'digitalSignature/fetchSignatures',
  async (params?: {
    documentId?: string
    documentType?: string
    signerId?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/digital-signatures', { params })
    return response.data
  }
)

export const createSignature = createAsyncThunk(
  'digitalSignature/createSignature',
  async (signatureData: {
    documentId: string
    documentType: string
    signatureData: string
    signerName: string
    signerEmail?: string
    signerRole: string
    location?: { latitude: number; longitude: number }
  }) => {
    const response = await api.post('/api/digital-signatures', signatureData)
    return response.data
  }
)

export const verifySignature = createAsyncThunk(
  'digitalSignature/verifySignature',
  async (signatureId: string) => {
    const response = await api.post(`/api/digital-signatures/${signatureId}/verify`)
    return response.data
  }
)

export const fetchSignatureTemplates = createAsyncThunk(
  'digitalSignature/fetchTemplates',
  async (documentType?: string) => {
    const response = await api.get('/api/digital-signatures/templates', {
      params: { documentType }
    })
    return response.data
  }
)

export const createSignatureTemplate = createAsyncThunk(
  'digitalSignature/createTemplate',
  async (templateData: Omit<SignatureTemplate, 'id' | 'createdAt'>) => {
    const response = await api.post('/api/digital-signatures/templates', templateData)
    return response.data
  }
)

export const fetchSignatureRequests = createAsyncThunk(
  'digitalSignature/fetchRequests',
  async (params?: { status?: string; requestedBy?: string }) => {
    const response = await api.get('/api/digital-signatures/requests', { params })
    return response.data
  }
)

export const createSignatureRequest = createAsyncThunk(
  'digitalSignature/createRequest',
  async (requestData: Omit<SignatureRequest, 'id' | 'createdAt' | 'status'>) => {
    const response = await api.post('/api/digital-signatures/requests', requestData)
    return response.data
  }
)

export const updateSignatureRequest = createAsyncThunk(
  'digitalSignature/updateRequest',
  async (params: {
    requestId: string
    signerEmail: string
    action: 'sign' | 'decline'
    signatureData?: string
  }) => {
    const response = await api.put(`/api/digital-signatures/requests/${params.requestId}`, params)
    return response.data
  }
)

export const generateSignedDocument = createAsyncThunk(
  'digitalSignature/generateSignedDocument',
  async (params: { documentId: string; includeSignatures: boolean }) => {
    const response = await api.post('/api/digital-signatures/generate-document', params, {
      responseType: 'blob'
    })
    return response.data
  }
)

const digitalSignatureSlice = createSlice({
  name: 'digitalSignature',
  initialState,
  reducers: {
    setSelectedSignature: (state, action) => {
      state.selectedSignature = action.payload
    },
    startSigningSession: (state, action) => {
      state.currentSigningSession = action.payload
    },
    endSigningSession: (state) => {
      state.currentSigningSession = null
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSignatures.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchSignatures.fulfilled, (state, action) => {
        state.loading = false
        state.signatures = action.payload
      })
      .addCase(fetchSignatures.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch signatures'
      })
      .addCase(createSignature.fulfilled, (state, action) => {
        state.signatures.push(action.payload)
      })
      .addCase(verifySignature.fulfilled, (state, action) => {
        const index = state.signatures.findIndex(sig => sig.id === action.payload.id)
        if (index !== -1) {
          state.signatures[index] = action.payload
        }
      })
      .addCase(fetchSignatureTemplates.fulfilled, (state, action) => {
        state.templates = action.payload
      })
      .addCase(createSignatureTemplate.fulfilled, (state, action) => {
        state.templates.push(action.payload)
      })
      .addCase(fetchSignatureRequests.fulfilled, (state, action) => {
        state.signatureRequests = action.payload
      })
      .addCase(createSignatureRequest.fulfilled, (state, action) => {
        state.signatureRequests.unshift(action.payload)
      })
      .addCase(updateSignatureRequest.fulfilled, (state, action) => {
        const index = state.signatureRequests.findIndex(req => req.id === action.payload.id)
        if (index !== -1) {
          state.signatureRequests[index] = action.payload
        }
      })
  },
})

export const {
  setSelectedSignature,
  startSigningSession,
  endSigningSession,
  clearError,
} = digitalSignatureSlice.actions

export default digitalSignatureSlice.reducer