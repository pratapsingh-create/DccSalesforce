import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  fetchOptimizedRoutes,
  fetchVehicles,
  fetchDeliverySchedules,
  fetchGPSTracking,
  optimizeRoute,
  updateRouteProgress,
  scheduleDelivery,
  updateDeliveryStatus,
  setSelectedRoute,
  setSelectedVehicle,
  setMapCenter,
  updateLiveTracking,
} from '../../store/slices/routesSlice'
import {
  MapIcon,
  TruckIcon,
  ClockIcon,
  MapPinIcon,
  PlayIcon,
  PauseIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  SignalIcon,
  FunnelIcon,
  Battery0Icon,
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'

const RouteOptimization: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const {
    optimizedRoutes,
    vehicles,
    deliverySchedules,
    gpsTracking,
    selectedRoute,
    selectedVehicle,
    mapCenter,
    loading,
  } = useSelector((state: RootState) => state.routes)
  const { user } = useSelector((state: RootState) => state.auth)
  
  const [selectedTab, setSelectedTab] = useState<'routes' | 'vehicles' | 'deliveries' | 'tracking'>('routes')
  const [showOptimizeModal, setShowOptimizeModal] = useState(false)
  const [mapView, setMapView] = useState<'list' | 'map'>('list')

  useEffect(() => {
    dispatch(fetchOptimizedRoutes())
    dispatch(fetchVehicles())
    dispatch(fetchDeliverySchedules())
    dispatch(fetchGPSTracking())
  }, [dispatch])

  // Simulate real-time GPS updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate GPS updates for active routes
      optimizedRoutes
        .filter(route => route.status === 'in_progress')
        .forEach(route => {
          const mockGPSData = {
            userId: route.salesPersonId,
            userName: route.salesPersonName,
            latitude: route.startLocation.latitude + (Math.random() - 0.5) * 0.01,
            longitude: route.startLocation.longitude + (Math.random() - 0.5) * 0.01,
            accuracy: 5,
            speed: Math.random() * 60,
            heading: Math.random() * 360,
            timestamp: new Date().toISOString(),
            activity: 'moving' as const,
            batteryLevel: 75 + Math.random() * 25,
            isOnline: true,
          }
          dispatch(updateLiveTracking(mockGPSData))
        })
    }, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [dispatch, optimizedRoutes])

  const getRouteStatusIcon = (status: string) => {
    switch (status) {
      case 'planned':
        return <ClockIcon className="h-5 w-5 text-blue-500" />
      case 'in_progress':
        return <PlayIcon className="h-5 w-5 text-green-500" />
      case 'completed':
        return <CheckCircleIcon className="h-5 w-5 text-green-600" />
      case 'cancelled':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getVehicleStatusIcon = (status: string) => {
    switch (status) {
      case 'available':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'in_use':
        return <PlayIcon className="h-5 w-5 text-blue-500" />
      case 'maintenance':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
      case 'out_of_service':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
      default:
        return <TruckIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getDeliveryStatusBadge = (status: string) => {
    const statusConfig = {
      scheduled: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Scheduled' },
      dispatched: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Dispatched' },
      in_transit: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'In Transit' },
      delivered: { bg: 'bg-green-100', text: 'text-green-800', label: 'Delivered' },
      failed: { bg: 'bg-red-100', text: 'text-red-800', label: 'Failed' },
      rescheduled: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Rescheduled' },
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.scheduled
    
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    )
  }

  const handleStartRoute = (routeId: string) => {
    dispatch(updateRouteProgress({
      routeId,
      pointId: '', // First point
      status: 'arrived',
    }))
  }

  const routeSummary = {
    totalRoutes: optimizedRoutes.length,
    activeRoutes: optimizedRoutes.filter(r => r.status === 'in_progress').length,
    completedToday: optimizedRoutes.filter(r => 
      r.status === 'completed' && 
      new Date(r.planDate).toDateString() === new Date().toDateString()
    ).length,
    totalDistance: optimizedRoutes.reduce((sum, r) => sum + r.totalDistance, 0),
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Route & Delivery Optimization</h1>
          <p className="text-gray-600">Optimize routes, track vehicles, and manage deliveries</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setMapView('list')}
              className={`px-3 py-2 text-sm font-medium rounded-md ${
                mapView === 'list'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setMapView('map')}
              className={`px-3 py-2 text-sm font-medium rounded-md ${
                mapView === 'map'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Map View
            </button>
          </div>
          <button
            onClick={() => setShowOptimizeModal(true)}
            className="btn-primary flex items-center"
          >
            <MapIcon className="h-4 w-4 mr-2" />
            Optimize Route
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500">
              <MapIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Routes</p>
              <p className="text-2xl font-bold text-gray-900">{routeSummary.totalRoutes}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <PlayIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Routes</p>
              <p className="text-2xl font-bold text-gray-900">{routeSummary.activeRoutes}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-500">
              <CheckCircleIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed Today</p>
              <p className="text-2xl font-bold text-gray-900">{routeSummary.completedToday}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-orange-500">
              <MapPinIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Distance</p>
              <p className="text-2xl font-bold text-gray-900">{routeSummary.totalDistance.toFixed(1)} km</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'routes', label: 'Optimized Routes', count: optimizedRoutes.length },
            { key: 'vehicles', label: 'Vehicles', count: vehicles.length },
            { key: 'deliveries', label: 'Deliveries', count: deliverySchedules.length },
            { key: 'tracking', label: 'Live Tracking', count: gpsTracking.filter(g => g.isOnline).length },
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

      {/* Tab Content */}
      {selectedTab === 'routes' && (
        <div className="space-y-6">
          {mapView === 'map' && (
            <div className="card">
              <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <MapIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Interactive Map</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Map integration with Google Maps/Leaflet would be implemented here
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {optimizedRoutes.map((route) => (
              <div key={route.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {getRouteStatusIcon(route.status)}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{route.routeName}</h3>
                      <p className="text-sm text-gray-500">{route.salesPersonName}</p>
                    </div>
                  </div>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    route.status === 'completed' ? 'bg-green-100 text-green-800' :
                    route.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                    route.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {route.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Plan Date:</span>
                    <span className="font-medium">{format(new Date(route.planDate), 'MMM dd, yyyy')}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Total Distance:</span>
                    <span className="font-medium">{route.totalDistance.toFixed(1)} km</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Estimated Duration:</span>
                    <span className="font-medium">{Math.round(route.estimatedDuration / 60)} hours</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Stops:</span>
                    <span className="font-medium">{route.points.length} customers</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="text-sm text-gray-600">Progress:</div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{
                        width: `${(route.points.filter(p => p.isCompleted).length / route.points.length) * 100}%`
                      }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500">
                    {route.points.filter(p => p.isCompleted).length} of {route.points.length} stops completed
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    {route.startTime ? `Started: ${format(new Date(route.startTime), 'HH:mm')}` : 'Not started'}
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {route.status === 'planned' && (
                      <button
                        onClick={() => handleStartRoute(route.id)}
                        className="btn-primary text-xs px-3 py-1"
                      >
                        Start Route
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedRoute(route)}
                      className="btn-secondary text-xs px-3 py-1"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedTab === 'vehicles' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {vehicles.map((vehicle) => (
            <div key={vehicle.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    vehicle.status === 'available' ? 'bg-green-100' :
                    vehicle.status === 'in_use' ? 'bg-blue-100' :
                    vehicle.status === 'maintenance' ? 'bg-yellow-100' :
                    'bg-red-100'
                  }`}>
                    <TruckIcon className={`h-6 w-6 ${
                      vehicle.status === 'available' ? 'text-green-600' :
                      vehicle.status === 'in_use' ? 'text-blue-600' :
                      vehicle.status === 'maintenance' ? 'text-yellow-600' :
                      'text-red-600'
                    }`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{vehicle.vehicleNumber}</h3>
                    <p className="text-sm text-gray-500 capitalize">{vehicle.type}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  {getVehicleStatusIcon(vehicle.status)}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Capacity:</span>
                  <span className="font-medium">{vehicle.capacity} units</span>
                </div>
                {vehicle.assignedToName && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Assigned To:</span>
                    <span className="font-medium">{vehicle.assignedToName}</span>
                  </div>
                )}
                {vehicle.fuelLevel && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Fuel Level:</span>
                    <div className="flex items-center space-x-2">
                      <FunnelIcon className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">{vehicle.fuelLevel}%</span>
                    </div>
                  </div>
                )}
              </div>

              {vehicle.currentLocation && (
                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-2">Current Location:</div>
                  <div className="text-xs text-gray-500">
                    Lat: {vehicle.currentLocation.latitude.toFixed(6)}, 
                    Lng: {vehicle.currentLocation.longitude.toFixed(6)}
                  </div>
                  <div className="text-xs text-gray-400">
                    Updated: {format(new Date(vehicle.currentLocation.timestamp), 'HH:mm:ss')}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  vehicle.status === 'available' ? 'bg-green-100 text-green-800' :
                  vehicle.status === 'in_use' ? 'bg-blue-100 text-blue-800' :
                  vehicle.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {vehicle.status.replace('_', ' ').toUpperCase()}
                </span>
                
                <button
                  onClick={() => setSelectedVehicle(vehicle)}
                  className="btn-secondary text-xs px-3 py-1"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedTab === 'deliveries' && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="table-header">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Scheduled Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time Slot
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Driver
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {deliverySchedules.map((delivery) => (
                  <tr key={delivery.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="text-sm font-medium text-gray-900">{delivery.orderNumber}</div>
                    </td>
                    <td className="table-cell">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{delivery.customerName}</div>
                        <div className="text-sm text-gray-500">{delivery.customerAddress}</div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">
                        {format(new Date(delivery.scheduledDate), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{delivery.scheduledTimeSlot}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{delivery.driverName || 'Unassigned'}</div>
                    </td>
                    <td className="table-cell">
                      {getDeliveryStatusBadge(delivery.status)}
                    </td>
                    <td className="table-cell">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        delivery.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                        delivery.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                        delivery.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {delivery.priority.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedTab === 'tracking' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {gpsTracking.map((tracking) => (
              <div key={tracking.id} className="card">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${tracking.isOnline ? 'bg-green-100' : 'bg-red-100'}`}>
                      <SignalIcon className={`h-5 w-5 ${tracking.isOnline ? 'text-green-600' : 'text-red-600'}`} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">{tracking.userName}</h3>
                      <p className="text-xs text-gray-500 capitalize">{tracking.activity}</p>
                    </div>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${tracking.isOnline ? 'bg-green-400' : 'bg-red-400'}`}></div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Speed:</span>
                    <span className="font-medium">{tracking.speed.toFixed(1)} km/h</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Accuracy:</span>
                    <span className="font-medium">{tracking.accuracy}m</span>
                  </div>
                  {tracking.batteryLevel && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Battery:</span>
                      <div className="flex items-center space-x-1">
                        <Battery0Icon className="h-4 w-4 text-gray-400" />
                        <span className="font-medium">{tracking.batteryLevel}%</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-xs text-gray-500">
                  <div>Lat: {tracking.latitude.toFixed(6)}</div>
                  <div>Lng: {tracking.longitude.toFixed(6)}</div>
                  <div>Updated: {format(new Date(tracking.timestamp), 'HH:mm:ss')}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default RouteOptimization