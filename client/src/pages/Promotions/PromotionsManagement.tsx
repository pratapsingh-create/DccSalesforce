import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  fetchPromotions,
  createPromotion,
  updatePromotion,
  approvePromotion,
  fetchDiscountHierarchy,
  setSelectedPromotion,
  setFilters,
  clearFilters,
} from '../../store/slices/promotionsSlice'
import {
  PlusIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  TagIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'

const PromotionsManagement: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { promotions, discountHierarchy, loading, filters } = useSelector((state: RootState) => state.promotions)
  const { user } = useSelector((state: RootState) => state.auth)
  
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [selectedTab, setSelectedTab] = useState<'active' | 'pending' | 'expired'>('active')

  useEffect(() => {
    dispatch(fetchPromotions())
    dispatch(fetchDiscountHierarchy())
  }, [dispatch])

  const filteredPromotions = promotions.filter(promotion => {
    const now = new Date()
    const startDate = new Date(promotion.startDate)
    const endDate = new Date(promotion.endDate)

    switch (selectedTab) {
      case 'active':
        return promotion.isActive && startDate <= now && endDate >= now
      case 'pending':
        return promotion.approvalStatus === 'pending'
      case 'expired':
        return endDate < now
      default:
        return true
    }
  })

  const handleApprovePromotion = (promotionId: string, approved: boolean) => {
    dispatch(approvePromotion({ promotionId, approved }))
  }

  const getPromotionTypeIcon = (type: string) => {
    switch (type) {
      case 'percentage':
        return <ChartBarIcon className="h-5 w-5 text-green-500" />
      case 'fixed_amount':
        return <CurrencyDollarIcon className="h-5 w-5 text-blue-500" />
      case 'volume_based':
        return <TagIcon className="h-5 w-5 text-purple-500" />
      case 'buy_x_get_y':
        return <TagIcon className="h-5 w-5 text-orange-500" />
      default:
        return <TagIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusBadge = (promotion: any) => {
    const now = new Date()
    const startDate = new Date(promotion.startDate)
    const endDate = new Date(promotion.endDate)

    if (promotion.approvalStatus === 'pending') {
      return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">Pending Approval</span>
    }
    if (promotion.approvalStatus === 'rejected') {
      return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Rejected</span>
    }
    if (!promotion.isActive) {
      return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">Inactive</span>
    }
    if (endDate < now) {
      return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Expired</span>
    }
    if (startDate > now) {
      return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">Scheduled</span>
    }
    return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Active</span>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Promotions & Discounts</h1>
          <p className="text-gray-600">Manage promotional campaigns and discount structures</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center"
          >
            <FunnelIcon className="h-4 w-4 mr-2" />
            Filters
          </button>
          {(user?.role === 'admin' || user?.role === 'sales_manager') && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Create Promotion
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'active', label: 'Active Promotions', count: promotions.filter(p => p.isActive && new Date(p.endDate) >= new Date()).length },
            { key: 'pending', label: 'Pending Approval', count: promotions.filter(p => p.approvalStatus === 'pending').length },
            { key: 'expired', label: 'Expired', count: promotions.filter(p => new Date(p.endDate) < new Date()).length },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSelectedTab(tab.key as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedTab === tab.key
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                  selectedTab === tab.key
                    ? 'bg-primary-100 text-primary-600'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select className="input-field">
                <option value="">All Types</option>
                <option value="percentage">Percentage</option>
                <option value="fixed_amount">Fixed Amount</option>
                <option value="volume_based">Volume Based</option>
                <option value="buy_x_get_y">Buy X Get Y</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Territory</label>
              <select className="input-field">
                <option value="">All Territories</option>
                <option value="north">North Zone</option>
                <option value="south">South Zone</option>
                <option value="east">East Zone</option>
                <option value="west">West Zone</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" className="input-field" />
            </div>
          </div>
          <div className="flex justify-end space-x-2 mt-4">
            <button
              onClick={() => dispatch(clearFilters())}
              className="btn-secondary"
            >
              Clear
            </button>
            <button className="btn-primary">Apply Filters</button>
          </div>
        </div>
      )}

      {/* Promotions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPromotions.map((promotion) => (
          <div key={promotion.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                {getPromotionTypeIcon(promotion.type)}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{promotion.name}</h3>
                  <p className="text-sm text-gray-500">{promotion.code}</p>
                </div>
              </div>
              {getStatusBadge(promotion)}
            </div>

            <p className="text-gray-600 mb-4 line-clamp-2">{promotion.description}</p>

            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <CalendarIcon className="h-4 w-4 mr-2" />
                {format(new Date(promotion.startDate), 'MMM dd, yyyy')} - {format(new Date(promotion.endDate), 'MMM dd, yyyy')}
              </div>
              
              {promotion.benefits.discountPercentage && (
                <div className="flex items-center text-sm text-green-600">
                  <ChartBarIcon className="h-4 w-4 mr-2" />
                  {promotion.benefits.discountPercentage}% Discount
                </div>
              )}
              
              {promotion.benefits.discountAmount && (
                <div className="flex items-center text-sm text-green-600">
                  <CurrencyDollarIcon className="h-4 w-4 mr-2" />
                  ${promotion.benefits.discountAmount} Off
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-500">
                Used: {promotion.usageCount}{promotion.usageLimit ? `/${promotion.usageLimit}` : ''}
              </div>
              
              <div className="flex items-center space-x-2">
                <button className="p-2 text-gray-400 hover:text-gray-600">
                  <EyeIcon className="h-4 w-4" />
                </button>
                
                {(user?.role === 'admin' || user?.role === 'sales_manager') && (
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <PencilIcon className="h-4 w-4" />
                  </button>
                )}
                
                {promotion.approvalStatus === 'pending' && (user?.role === 'admin' || user?.role === 'sales_manager') && (
                  <>
                    <button
                      onClick={() => handleApprovePromotion(promotion.id, true)}
                      className="p-2 text-green-400 hover:text-green-600"
                    >
                      <CheckIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleApprovePromotion(promotion.id, false)}
                      className="p-2 text-red-400 hover:text-red-600"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredPromotions.length === 0 && (
        <div className="text-center py-12">
          <TagIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No promotions found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {selectedTab === 'active' ? 'No active promotions at the moment.' : 
             selectedTab === 'pending' ? 'No promotions pending approval.' :
             'No expired promotions found.'}
          </p>
        </div>
      )}

      {/* Discount Hierarchy Section */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Discount Hierarchy</h3>
        <div className="space-y-3">
          {discountHierarchy.map((level) => (
            <div key={level.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900">{level.name}</h4>
                <p className="text-sm text-gray-500">Level {level.level}</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">Max {level.maxDiscountPercentage}%</p>
                <p className="text-sm text-gray-500">
                  {level.requiresApproval ? 'Requires Approval' : 'Auto Approved'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default PromotionsManagement