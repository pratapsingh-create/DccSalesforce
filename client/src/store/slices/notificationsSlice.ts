import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface Notification {
  id: string
  userId: string
  type: 'info' | 'warning' | 'error' | 'success'
  category: 'order' | 'payment' | 'inventory' | 'system' | 'promotion' | 'task'
  title: string
  message: string
  data?: Record<string, any>
  isRead: boolean
  priority: 'low' | 'medium' | 'high' | 'urgent'
  createdAt: string
  readAt?: string
}

interface NotificationsState {
  notifications: Notification[]
  unreadCount: number
  loading: boolean
  error: string | null
  filters: {
    category?: string
    type?: string
    isRead?: boolean
  }
}

const initialState: NotificationsState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
  filters: {},
}

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (params?: {
    category?: string
    type?: string
    isRead?: boolean
    page?: number
    limit?: number
  }) => {
    const response = await api.get('/api/notifications', { params })
    return response.data
  }
)

export const markAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (notificationId: string) => {
    const response = await api.put(`/api/notifications/${notificationId}/read`)
    return response.data
  }
)

export const markAllAsRead = createAsyncThunk(
  'notifications/markAllAsRead',
  async () => {
    const response = await api.put('/api/notifications/read-all')
    return response.data
  }
)

export const deleteNotification = createAsyncThunk(
  'notifications/deleteNotification',
  async (notificationId: string) => {
    await api.delete(`/api/notifications/${notificationId}`)
    return notificationId
  }
)

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload)
      if (!action.payload.isRead) {
        state.unreadCount += 1
      }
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
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false
        state.notifications = action.payload.notifications
        state.unreadCount = action.payload.unreadCount
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch notifications'
      })
      .addCase(markAsRead.fulfilled, (state, action) => {
        const notification = state.notifications.find(n => n.id === action.payload.id)
        if (notification && !notification.isRead) {
          notification.isRead = true
          notification.readAt = action.payload.readAt
          state.unreadCount -= 1
        }
      })
      .addCase(markAllAsRead.fulfilled, (state) => {
        state.notifications.forEach(notification => {
          notification.isRead = true
          notification.readAt = new Date().toISOString()
        })
        state.unreadCount = 0
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const notification = state.notifications.find(n => n.id === action.payload)
        if (notification && !notification.isRead) {
          state.unreadCount -= 1
        }
        state.notifications = state.notifications.filter(n => n.id !== action.payload)
      })
  },
})

export const { addNotification, setFilters, clearFilters, clearError } = notificationsSlice.actions
export default notificationsSlice.reducer