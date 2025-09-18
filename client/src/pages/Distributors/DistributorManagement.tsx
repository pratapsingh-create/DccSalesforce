import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import { fetchDistributors } from '../../store/slices/distributorsSlice'
import {
  BuildingStorefrontIcon,
  PlusIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  PhoneIcon,
  EnvelopeIcon,
} from '@heroicons/react/24/outline'

const DistributorManagement: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { distributors, loading } = useSelector((state: RootState) => state.distributors)
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    dispatch(fetchDistributors())
  }, [dispatch])

  const getTypeBadge = (type: string) => {
    const colors = {
      distributor: 'bg-blue-100 text-blue-800',
      dealer: 'bg-green-100 text-green-800',
      chain_store: 'bg-purple-100 text-purple-800',
    }
    return colors[type as keyof typeof colors] || colors.distributor
  }

  const distributorSummary = {
    totalDistributors: distributors.length,
    activeDistributors: distributors.filter(d => d.isActive).length,
    totalRevenue: distributors.reduce((sum, d) => sum + d.totalRevenue, 0),
    averageRating: distributors.reduce((sum, d) => sum + d.performanceRating, 0) / distributors.length || 0,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Distributor Management</h1>
          <p className="text-gray-600">Manage distributor relationships and performance</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center"
          >
            <FunnelIcon className="h-4 w-4 mr-2" />
            Filters
          </button>
          <button className="btn-primary flex items-center">
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Distributor
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500">
              <BuildingStorefrontIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Distributors</p>
              <p className="text-2xl font-bold text-gray-900">{distributorSummary.totalDistributors}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <BuildingStorefrontIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Distributors</p>
              <p className="text-2xl font-bold text-gray-900">{distributorSummary.activeDistributors}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-500">
              <BuildingStorefrontIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">${distributorSummary.totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-orange-500">
              <BuildingStorefrontIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Rating</p>
              <p className="text-2xl font-bold text-gray-900">{distributorSummary.averageRating.toFixed(1)}/5</p>
            </div>
          </div>
        </div>
      </div>

      {/* Distributors Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {distributors.map((distributor) => (
          <div key={distributor.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{distributor.name}</h3>
                <p className="text-sm text-gray-500">{distributor.code}</p>
              </div>
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeBadge(distributor.type)}`}>
                {distributor.type.replace('_', ' ').toUpperCase()}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <PhoneIcon className="h-4 w-4 mr-2" />
                {distributor.phoneNumber}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <EnvelopeIcon className="h-4 w-4 mr-2" />
                {distributor.email}
              </div>
              <div className="text-sm text-gray-600">
                {distributor.city}, {distributor.state}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
              <div>
                <p className="text-gray-600">Credit Limit</p>
                <p className="font-medium">${distributor.creditLimit.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-600">Outstanding</p>
                <p className="font-medium">${distributor.outstandingAmount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-600">Total Orders</p>
                <p className="font-medium">{distributor.totalOrders}</p>
              </div>
              <div>
                <p className="text-gray-600">Performance</p>
                <p className="font-medium">{distributor.performanceRating}/5</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                distributor.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {distributor.isActive ? 'Active' : 'Inactive'}
              </span>
              
              <div className="flex items-center space-x-2">
                <button className="text-gray-400 hover:text-gray-600">
                  <EyeIcon className="h-4 w-4" />
                </button>
                <button className="text-gray-400 hover:text-gray-600">
                  <PencilIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DistributorManagement