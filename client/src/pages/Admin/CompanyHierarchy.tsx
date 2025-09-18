import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import { fetchCompanies, fetchDepots, fetchZones, fetchRoutes } from '../../store/slices/hierarchySlice'
import {
  BuildingOfficeIcon,
  MapPinIcon,
  GlobeAltIcon,
  PlusIcon,
  PencilIcon,
  EyeIcon,
} from '@heroicons/react/24/outline'

const CompanyHierarchy: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { companies, depots, zones, routes, loading } = useSelector((state: RootState) => state.hierarchy)
  const [selectedTab, setSelectedTab] = useState<'companies' | 'depots' | 'zones' | 'routes'>('companies')

  useEffect(() => {
    dispatch(fetchCompanies())
    dispatch(fetchDepots())
    dispatch(fetchZones())
    dispatch(fetchRoutes())
  }, [dispatch])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Company Hierarchy</h1>
          <p className="text-gray-600">Manage organizational structure and locations</p>
        </div>
        <button className="btn-primary flex items-center">
          <PlusIcon className="h-4 w-4 mr-2" />
          Add New
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'companies', label: 'Companies', count: companies.length, icon: BuildingOfficeIcon },
            { key: 'depots', label: 'Depots', count: depots.length, icon: MapPinIcon },
            { key: 'zones', label: 'Zones', count: zones.length, icon: GlobeAltIcon },
            { key: 'routes', label: 'Routes', count: routes.length, icon: MapPinIcon },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSelectedTab(tab.key as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                selectedTab === tab.key
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4 mr-2" />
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

      {/* Content */}
      <div className="card">
        <div className="text-center py-12">
          <BuildingOfficeIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Company Hierarchy Management</h3>
          <p className="mt-1 text-sm text-gray-500">
            Manage companies, depots, zones, and routes in your organizational structure.
          </p>
        </div>
      </div>
    </div>
  )
}

export default CompanyHierarchy