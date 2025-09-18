import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  DevicePhoneMobileIcon,
  MapPinIcon,
  ShoppingCartIcon,
  CameraIcon,
  QrCodeIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'

const MobileSales: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth)
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null)

  useEffect(() => {
    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          })
        },
        (error) => {
          console.error('Error getting location:', error)
        }
      )
    }
  }, [])

  const quickActions = [
    { name: 'Start Visit', icon: MapPinIcon, color: 'bg-blue-500', href: '/visits' },
    { name: 'Create Order', icon: ShoppingCartIcon, color: 'bg-green-500', href: '/orders' },
    { name: 'Scan QR Code', icon: QrCodeIcon, color: 'bg-purple-500', action: 'scan' },
    { name: 'Take Photo', icon: CameraIcon, color: 'bg-orange-500', action: 'camera' },
    { name: 'View Customers', icon: UserGroupIcon, color: 'bg-indigo-500', href: '/customers' },
    { name: 'Collect Payment', icon: DevicePhoneMobileIcon, color: 'bg-red-500', href: '/payments' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Mobile Sales</h1>
        <p className="text-gray-600">Field operations dashboard</p>
        {currentLocation && (
          <p className="text-sm text-gray-500 mt-2">
            📍 Current Location: {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
          </p>
        )}
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {quickActions.map((action) => (
          <button
            key={action.name}
            className="card hover:shadow-lg transition-shadow p-6 text-center"
          >
            <div className={`mx-auto w-12 h-12 ${action.color} rounded-full flex items-center justify-center mb-3`}>
              <action.icon className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-sm font-medium text-gray-900">{action.name}</h3>
          </button>
        ))}
      </div>

      {/* Today's Summary */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">5</p>
            <p className="text-sm text-gray-600">Visits Completed</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">12</p>
            <p className="text-sm text-gray-600">Orders Created</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">$15,750</p>
            <p className="text-sm text-gray-600">Revenue Generated</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">8</p>
            <p className="text-sm text-gray-600">Payments Collected</p>
          </div>
        </div>
      </div>

      {/* Nearby Customers */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Nearby Customers</h3>
        <div className="space-y-3">
          {[
            { name: 'ABC Store', distance: '0.5 km', vip: 'gold', lastVisit: '2 days ago' },
            { name: 'XYZ Market', distance: '1.2 km', vip: 'platinum', lastVisit: '1 week ago' },
            { name: 'DEF Shop', distance: '2.1 km', vip: 'silver', lastVisit: '3 days ago' },
          ].map((customer, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{customer.name}</p>
                <p className="text-sm text-gray-500">Last visit: {customer.lastVisit}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">{customer.distance}</p>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  customer.vip === 'platinum' ? 'bg-purple-100 text-purple-800' :
                  customer.vip === 'gold' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {customer.vip.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MobileSales