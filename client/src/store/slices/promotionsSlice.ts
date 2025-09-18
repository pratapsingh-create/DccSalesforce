import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../config'

interface Promotion {
  id: string
  name: string
  code: string
  type: 'percentage' | 'fixed_amount' | 'volume_based' | 'buy_x_get_y' | 'tiered_pricing' | 'customer_group'
  description: string
  startDate: string
  endDate: string
  isAutoActivated: boolean
  seasonalTrigger?: {
    season: 'spring' | 'summer' | 'autumn' | 'winter'
    startMonth: number
    endMonth: number
  }
  isActive: boolean
  conditions: {
    minQuantity?: number
    minAmount?: number
    productIds?: string[]
    customerTypes?: string[]
    customerGroups?: string[]
    vipSegments?: string[]
    territories?: string[]
    dayOfWeek?: number[]
    timeOfDay?: { start: string; end: string }
  }
  benefits: {
    discountPercentage?: number
    discountAmount?: number
    freeQuantity?: number
    freeProductId?: string
    tieredPricing?: Array<{
      minQuantity: number
      maxQuantity?: number
      discountPercentage: number
      fixedPrice?: number
    }>
    buyXGetY?: {
      buyQuantity: number
      getQuantity: number
      getProductId?: string
      maxApplications?: number
    }
  }
  priority: number
  stackable: boolean
  usageLimit?: number
  usageCount: number
  createdBy: string
  approvedBy?: string
  approvalStatus: 'pending' | 'approved' | 'rejected'
  createdAt: string
  updatedAt: string
}

interface CustomerGroupPricing {
  id: string
  customerGroupId: string
  customerGroupName: string
  productId: string
  productName: string
  basePrice: number
  groupPrice: number
  discountPercentage: number
  effectiveFrom: string
  effectiveTo?: string
  isActive: boolean
  createdAt: string
}

interface TieredPricing {
  id: string
  productId: string
  productName: string
  customerGroup?: string
  territory?: string
  tiers: Array<{
    minQuantity: number
    maxQuantity?: number
    unitPrice: number
    discountPercentage: number
  }>
  isActive: boolean
  effectiveFrom: string
  effectiveTo?: string
  createdAt: string
}

interface SeasonalPromotion {
  id: string
  name: string
  season: 'spring' | 'summer' | 'autumn' | 'winter'
  autoActivationRules: {
    triggerDate: string
    endDate: string
    conditions: Record<string, any>
  }
  promotionTemplate: Omit<Promotion, 'id' | 'createdAt' | 'updatedAt'>
  lastActivated?: string
  activationCount: number
  isActive: boolean
  createdAt: string
}

interface DiscountHierarchy {
  id: string
  name: string
  level: number
  maxDiscountPercentage: number
  requiresApproval: boolean
  approverRoles: string[]
  parentId?: string
  children: DiscountHierarchy[]
}

interface PromotionsState {
  promotions: Promotion[]
  customerGroupPricing: CustomerGroupPricing[]
  tieredPricing: TieredPricing[]
  seasonalPromotions: SeasonalPromotion[]
  discountHierarchy: DiscountHierarchy[]
  selectedPromotion: Promotion | null
  loading: boolean
  error: string | null
  filters: {
    type?: string
    status?: string
    territory?: string
    dateRange?: { start: string; end: string }
  }
}

const initialState: PromotionsState = {
  promotions: [],
  customerGroupPricing: [],
  tieredPricing: [],
  seasonalPromotions: [],
  discountHierarchy: [],
  selectedPromotion: null,
  loading: false,
  error: null,
  filters: {},
}

export const fetchPromotions = createAsyncThunk(
  'promotions/fetchPromotions',
  async (params?: {
    type?: string
    status?: string
    territory?: string
    dateRange?: { start: string; end: string }
  }) => {
    const response = await api.get('/api/promotions', { params })
    return response.data
  }
)

export const createPromotion = createAsyncThunk(
  'promotions/createPromotion',
  async (promotionData: Omit<Promotion, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'>) => {
    const response = await api.post('/api/promotions', promotionData)
    return response.data
  }
)

export const updatePromotion = createAsyncThunk(
  'promotions/updatePromotion',
  async ({ id, ...updateData }: Partial<Promotion> & { id: string }) => {
    const response = await api.put(`/api/promotions/${id}`, updateData)
    return response.data
  }
)

export const approvePromotion = createAsyncThunk(
  'promotions/approvePromotion',
  async ({ promotionId, approved, notes }: { promotionId: string; approved: boolean; notes?: string }) => {
    const response = await api.post(`/api/promotions/${promotionId}/approve`, { approved, notes })
    return response.data
  }
)

export const fetchDiscountHierarchy = createAsyncThunk(
  'promotions/fetchDiscountHierarchy',
  async () => {
    const response = await api.get('/api/promotions/discount-hierarchy')
    return response.data
  }
)

export const applyPromotion = createAsyncThunk(
  'promotions/applyPromotion',
  async (params: { promotionId: string; orderId: string; customerId: string }) => {
    const response = await api.post('/api/promotions/apply', params)
    return response.data
  }
)

export const fetchCustomerGroupPricing = createAsyncThunk(
  'promotions/fetchCustomerGroupPricing',
  async (params?: { customerGroupId?: string; productId?: string }) => {
    const response = await api.get('/api/promotions/customer-group-pricing', { params })
    return response.data
  }
)

export const createCustomerGroupPricing = createAsyncThunk(
  'promotions/createCustomerGroupPricing',
  async (pricingData: Omit<CustomerGroupPricing, 'id' | 'createdAt'>) => {
    const response = await api.post('/api/promotions/customer-group-pricing', pricingData)
    return response.data
  }
)

export const fetchTieredPricing = createAsyncThunk(
  'promotions/fetchTieredPricing',
  async (params?: { productId?: string; customerGroup?: string }) => {
    const response = await api.get('/api/promotions/tiered-pricing', { params })
    return response.data
  }
)

export const createTieredPricing = createAsyncThunk(
  'promotions/createTieredPricing',
  async (pricingData: Omit<TieredPricing, 'id' | 'createdAt'>) => {
    const response = await api.post('/api/promotions/tiered-pricing', pricingData)
    return response.data
  }
)

export const fetchSeasonalPromotions = createAsyncThunk(
  'promotions/fetchSeasonalPromotions',
  async () => {
    const response = await api.get('/api/promotions/seasonal')
    return response.data
  }
)

export const createSeasonalPromotion = createAsyncThunk(
  'promotions/createSeasonalPromotion',
  async (seasonalData: Omit<SeasonalPromotion, 'id' | 'createdAt' | 'activationCount'>) => {
    const response = await api.post('/api/promotions/seasonal', seasonalData)
    return response.data
  }
)

export const activateSeasonalPromotion = createAsyncThunk(
  'promotions/activateSeasonalPromotion',
  async (seasonalPromotionId: string) => {
    const response = await api.post(`/api/promotions/seasonal/${seasonalPromotionId}/activate`)
    return response.data
  }
)

export const calculatePromotionPrice = createAsyncThunk(
  'promotions/calculatePrice',
  async (params: {
    productId: string
    quantity: number
    customerId: string
    orderDate: string
  }) => {
    const response = await api.post('/api/promotions/calculate-price', params)
    return response.data
  }
)

const promotionsSlice = createSlice({
  name: 'promotions',
  initialState,
  reducers: {
    setSelectedPromotion: (state, action) => {
      state.selectedPromotion = action.payload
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
      .addCase(fetchPromotions.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchPromotions.fulfilled, (state, action) => {
        state.loading = false
        state.promotions = action.payload
      })
      .addCase(fetchPromotions.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch promotions'
      })
      .addCase(createPromotion.fulfilled, (state, action) => {
        state.promotions.unshift(action.payload)
      })
      .addCase(updatePromotion.fulfilled, (state, action) => {
        const index = state.promotions.findIndex(promo => promo.id === action.payload.id)
        if (index !== -1) {
          state.promotions[index] = action.payload
        }
      })
      .addCase(approvePromotion.fulfilled, (state, action) => {
        const index = state.promotions.findIndex(promo => promo.id === action.payload.id)
        if (index !== -1) {
          state.promotions[index] = action.payload
        }
      })
      .addCase(fetchDiscountHierarchy.fulfilled, (state, action) => {
        state.discountHierarchy = action.payload
      })
      .addCase(fetchCustomerGroupPricing.fulfilled, (state, action) => {
        state.customerGroupPricing = action.payload
      })
      .addCase(createCustomerGroupPricing.fulfilled, (state, action) => {
        state.customerGroupPricing.push(action.payload)
      })
      .addCase(fetchTieredPricing.fulfilled, (state, action) => {
        state.tieredPricing = action.payload
      })
      .addCase(createTieredPricing.fulfilled, (state, action) => {
        state.tieredPricing.push(action.payload)
      })
      .addCase(fetchSeasonalPromotions.fulfilled, (state, action) => {
        state.seasonalPromotions = action.payload
      })
      .addCase(createSeasonalPromotion.fulfilled, (state, action) => {
        state.seasonalPromotions.push(action.payload)
      })
      .addCase(activateSeasonalPromotion.fulfilled, (state, action) => {
        const index = state.seasonalPromotions.findIndex(promo => promo.id === action.payload.id)
        if (index !== -1) {
          state.seasonalPromotions[index] = action.payload
        }
      })
  },
})

export const { setSelectedPromotion, setFilters, clearFilters, clearError } = promotionsSlice.actions
export default promotionsSlice.reducer