import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'


interface Payment {
  id: string
  customerId: string
  customerName: string
  invoiceId?: string
  invoiceNumber?: string
  amount: number
  paymentMethod: 'cash' | 'cheque' | 'bank_transfer' | 'credit_card' | 'digital_wallet'
  paymentDate: string
  collectedBy: string
  collectorName: string
  status: 'pending' | 'verified' | 'deposited' | 'bounced' | 'cancelled'
  reference: string
  notes?: string
  latitude?: number
  longitude?: number
  receiptImage?: string
  bankDetails?: {
    bankName: string
    accountNumber: string
    chequeNumber?: string
    transactionId?: string
  }
  verifiedBy?: string
  verifiedAt?: string
  depositedAt?: string
  createdAt: string
  updatedAt: string
}

interface CreditLimit {
  id: string
  customerId: string
  customerName: string
  creditLimit: number
  outstandingAmount: number
  availableCredit: number
  overdueDays: number
  lastPaymentDate?: string
  creditScore: number
  paymentTerms: number
  isBlocked: boolean
  blockedReason?: string
  createdAt: string
  updatedAt: string
}

interface PaymentReminder {
  id: string
  customerId: string
  customerName: string
  invoiceId: string
  invoiceNumber: string
  amount: number
  dueDate: string
  overdueDays: number
  reminderType: 'sms' | 'email' | 'call' | 'visit'
  reminderDate: string
  status: 'sent' | 'acknowledged' | 'paid' | 'escalated'
  sentBy: string
  response?: string
  nextReminderDate?: string
  createdAt: string
}

interface Settlement {
  id: string
  collectorId: string
  collectorName: string
  settlementDate: string
  totalAmount: number
  cashAmount: number
  chequeAmount: number
  bankTransferAmount: number
  paymentIds: string[]
  status: 'pending' | 'verified' | 'deposited'
  verifiedBy?: string
  verifiedAt?: string
  depositSlip?: string
  bankDepositDate?: string
  createdAt: string
}

interface PaymentsState {
  payments: Payment[]
  creditLimits: CreditLimit[]
  reminders: PaymentReminder[]
  settlements: Settlement[]
  selectedPayment: Payment | null
  loading: boolean
  error: string | null
  filters: {
    status?: string
    paymentMethod?: string
    collectorId?: string
    customerId?: string
    dateRange?: { start: string; end: string }
  }
}

const initialState: PaymentsState = {
  payments: [],
  creditLimits: [],
  reminders: [],
  settlements: [],
  selectedPayment: null,
  loading: false,
  error: null,
  filters: {},
}

export const fetchPayments = createAsyncThunk(
  'payments/fetchPayments',
  async (params?: {
    status?: string
    paymentMethod?: string
    collectorId?: string
    customerId?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/payments', { params })
    return response.data
  }
)

export const createPayment = createAsyncThunk(
  'payments/createPayment',
  async (paymentData: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/api/payments', paymentData)
    return response.data
  }
)

export const verifyPayment = createAsyncThunk(
  'payments/verifyPayment',
  async ({ paymentId, verified, notes }: { paymentId: string; verified: boolean; notes?: string }) => {
    const response = await api.post(`/api/payments/${paymentId}/verify`, { verified, notes })
    return response.data
  }
)

export const fetchCreditLimits = createAsyncThunk(
  'payments/fetchCreditLimits',
  async (params?: { customerId?: string; overdue?: boolean }) => {
    const response = await api.get('/api/payments/credit-limits', { params })
    return response.data
  }
)

export const updateCreditLimit = createAsyncThunk(
  'payments/updateCreditLimit',
  async ({ customerId, creditLimit, reason }: { customerId: string; creditLimit: number; reason: string }) => {
    const response = await api.put(`/api/payments/credit-limits/${customerId}`, { creditLimit, reason })
    return response.data
  }
)

export const fetchPaymentReminders = createAsyncThunk(
  'payments/fetchReminders',
  async (params?: { customerId?: string; overdue?: boolean }) => {
    const response = await api.get('/api/payments/reminders', { params })
    return response.data
  }
)

export const sendPaymentReminder = createAsyncThunk(
  'payments/sendReminder',
  async (reminderData: Omit<PaymentReminder, 'id' | 'createdAt' | 'status'>) => {
    const response = await api.post('/api/payments/reminders', reminderData)
    return response.data
  }
)

export const createSettlement = createAsyncThunk(
  'payments/createSettlement',
  async (settlementData: Omit<Settlement, 'id' | 'createdAt'>) => {
    const response = await api.post('/api/payments/settlements', settlementData)
    return response.data
  }
)

export const fetchSettlements = createAsyncThunk(
  'payments/fetchSettlements',
  async (params?: { collectorId?: string; status?: string; dateRange?: { start: string; end: string } }) => {
    const response = await api.get('/api/payments/settlements', { params })
    return response.data
  }
)

const paymentsSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    setSelectedPayment: (state, action) => {
      state.selectedPayment = action.payload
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
      .addCase(fetchPayments.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchPayments.fulfilled, (state, action) => {
        state.loading = false
        state.payments = action.payload
      })
      .addCase(fetchPayments.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch payments'
      })
      .addCase(createPayment.fulfilled, (state, action) => {
        state.payments.unshift(action.payload)
      })
      .addCase(verifyPayment.fulfilled, (state, action) => {
        const index = state.payments.findIndex(payment => payment.id === action.payload.id)
        if (index !== -1) {
          state.payments[index] = action.payload
        }
      })
      .addCase(fetchCreditLimits.fulfilled, (state, action) => {
        state.creditLimits = action.payload
      })
      .addCase(updateCreditLimit.fulfilled, (state, action) => {
        const index = state.creditLimits.findIndex(limit => limit.customerId === action.payload.customerId)
        if (index !== -1) {
          state.creditLimits[index] = action.payload
        }
      })
      .addCase(fetchPaymentReminders.fulfilled, (state, action) => {
        state.reminders = action.payload
      })
      .addCase(sendPaymentReminder.fulfilled, (state, action) => {
        state.reminders.unshift(action.payload)
      })
      .addCase(fetchSettlements.fulfilled, (state, action) => {
        state.settlements = action.payload
      })
      .addCase(createSettlement.fulfilled, (state, action) => {
        state.settlements.unshift(action.payload)
      })
  },
})

export const { setSelectedPayment, setFilters, clearFilters, clearError } = paymentsSlice.actions
export default paymentsSlice.reducer