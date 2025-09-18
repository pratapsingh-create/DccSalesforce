import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import api from '../../config'


interface User {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  role: 'admin' | 'sales_manager' | 'sales_supervisor' | 'coordinator' | 'sales_person' | 'merchandiser' | 'cooler_technician'
  companyId: string
  depotId?: string
  zoneId?: string
  routeIds?: string[]
  permissions: string[]
  isActive: boolean
  lastLogin?: string
  profileImage?: string
  phoneNumber?: string
  address?: string
  employeeId: string
  joiningDate: string
  reportingTo?: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  loading: false,
  error: null,
}

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }) => {
    const response = await api.post('/api/auth/login', credentials)
    localStorage.setItem('token', response.data.token)
    return response.data
  }
)

export const logout = createAsyncThunk('auth/logout', async () => {
  localStorage.removeItem('token')
  return null
})

export const getCurrentUser = createAsyncThunk('auth/getCurrentUser', async () => {
  const token = localStorage.getItem('token')
  if (!token) throw new Error('No token found')
  
  const response = await api.get('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` }
  })
  return response.data
})

const authSlice = createSlice({
  name: 'auth',
 
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    updateProfile: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.user
        state.token = action.payload.token
        state.isAuthenticated = true
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Login failed'
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null
        state.token = null
        state.isAuthenticated = false
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload
        state.isAuthenticated = true
      })
  },
})

export const { clearError, updateProfile } = authSlice.actions
export default authSlice.reducer