import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  MapPinIcon,
  ShoppingCartIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  ClockIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline'

const SalesPersonDashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth)

  const salesStats = {
    todayVisits: 8,
    completedVisits: 5,
    pendingVisits: 3,
    todayOrders: 12,
    todayRevenue: 15750,
    monthlyTarget: 50000,
    monthlyAchieved: 32500,
  }

  const recentActivities = [
    { id: 1, type: 'visit', customer: 'ABC Store', time: '10:30 AM', status: 'completed' },
    { id: 2, type: 'order', customer: 'XYZ Market', amount: 2500, time: '11:15 AM', status: 'confirmed' },
    { id: 3, type: 'payment', customer: 'DEF Shop', amount: 1800, time: '12:00 PM', status: 'collected' },
    { id: 4, type: 'visit', customer: 'GHI Store', time: '02:30 PM', status: 'in_progress' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.firstName}!</p>
        </div>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500">
              <MapPinIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Today's Visits</p>
              <p className="text-2xl font-bold text-gray-900">{salesStats.completedVisits}/{salesStats.todayVisits}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <ShoppingCartIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Today's Orders</p>
              <p className="text-2xl font-bold text-gray-900">{salesStats.todayOrders}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-500">
              <CurrencyDollarIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Today's Revenue</p>
              <p className="text-2xl font-bold text-gray-900">${salesStats.todayRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-orange-500">
              <UserGroupIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Monthly Target</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round((salesStats.monthlyAchieved / salesStats.monthlyTarget) * 100)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activities</h3>
        <div className="space-y-3">
          {recentActivities.map((activity) => (
            <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-full ${
                  activity.type === 'visit' ? 'bg-blue-100' :
                  activity.type === 'order' ? 'bg-green-100' :
                  'bg-purple-100'
                }`}>
                  {activity.type === 'visit' ? (
                    <MapPinIcon className="h-4 w-4 text-blue-600" />
                  ) : activity.type === 'order' ? (
                    <ShoppingCartIcon className="h-4 w-4 text-green-600" />
                  ) : (
                    <CurrencyDollarIcon className="h-4 w-4 text-purple-600" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{activity.customer}</p>
                  <p className="text-xs text-gray-500 capitalize">{activity.type}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-900">{activity.time}</p>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  activity.status === 'completed' ? 'bg-green-100 text-green-800' :
                  activity.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                  activity.status === 'collected' ? 'bg-purple-100 text-purple-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {activity.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default SalesPersonDashboard