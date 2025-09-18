import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  fetchVisits,
  startVisit,
  addVisitActivity,
  scanCooler,
  endVisit,
  setActiveVisit,
} from '../../store/slices/visitsSlice'
import { fetchNearbyCustomers } from '../../store/slices/customersSlice'
import {
  PlayIcon,
  StopIcon,
  MapPinIcon,
  CameraIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  ClockIcon,
  CheckCircleIcon,
  QrCodeIcon,
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'

const VisitManagement: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { visits, activeVisit, loading } = useSelector((state: RootState) => state.visits)
  const { nearbyCustomers } = useSelector((state: RootState) => state.customers)
  const { user } = useSelector((state: RootState) => state.auth)
  
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null)
  const [showStartVisitModal, setShowStartVisitModal] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  const [visitPurpose, setVisitPurpose] = useState('sales')

  useEffect(() => {
    dispatch(fetchVisits({ salesPersonId: user?.id }))
    getCurrentLocation()
  }, [dispatch, user?.id])

  useEffect(() => {
    if (currentLocation) {
      dispatch(fetchNearbyCustomers({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        radius: 5000, // 5km radius
        salesPersonId: user?.id,
      }))
    }
  }, [dispatch, currentLocation, user?.id])

  const getCurrentLocation = () => {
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
  }

  const handleStartVisit = () => {
    if (selectedCustomer && currentLocation) {
      dispatch(startVisit({
        customerId: selectedCustomer.id,
        routeId: selectedCustomer.routeId,
        visitType: 'planned',
        purpose: visitPurpose,
        location: currentLocation,
      }))
      setShowStartVisitModal(false)
      setSelectedCustomer(null)
    }
  }

  const handleVisitActivity = (type: string, data?: any) => {
    if (activeVisit && currentLocation) {
      dispatch(addVisitActivity({
        visitId: activeVisit.id,
        activity: {
          type,
          data,
          location: currentLocation,
          notes: data?.notes || '',
        },
      }))
    }
  }

  const handleScanCooler = (coolerData: any) => {
    if (activeVisit && currentLocation) {
      dispatch(scanCooler({
        visitId: activeVisit.id,
        coolerData: {
          ...coolerData,
          location: currentLocation,
        },
      }))
    }
  }

  const handleEndVisit = (visitNotes: string, customerFeedback: string) => {
    if (activeVisit && currentLocation) {
      dispatch(endVisit({
        visitId: activeVisit.id,
        endLocation: currentLocation,
        visitNotes,
        customerFeedback,
      }))
    }
  }

  const getVipSegmentBadge = (segment: string) => {
    const colors = {
      platinum: 'bg-purple-100 text-purple-800',
      gold: 'bg-yellow-100 text-yellow-800',
      silver: 'bg-gray-100 text-gray-800',
    }
    return colors[segment as keyof typeof colors] || colors.silver
  }

  const getVisitStatusIcon = (status: string) => {
    switch (status) {
      case 'started':
        return <PlayIcon className="h-5 w-5 text-green-500" />
      case 'in_progress':
        return <ClockIcon className="h-5 w-5 text-blue-500" />
      case 'completed':
        return <CheckCircleIcon className="h-5 w-5 text-green-600" />
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Visit Management</h1>
          <p className="text-gray-600">Manage customer visits and field activities</p>
        </div>
        <div className="flex items-center space-x-4">
          {activeVisit ? (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-green-600 font-medium">
                Active Visit: {activeVisit.customerName}
              </span>
              <button
                onClick={() => handleEndVisit('', '')}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center"
              >
                <StopIcon className="h-4 w-4 mr-2" />
                End Visit
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowStartVisitModal(true)}
              className="btn-primary flex items-center"
            >
              <PlayIcon className="h-4 w-4 mr-2" />
              Start Visit
            </button>
          )}
        </div>
      </div>

      {/* Active Visit Panel */}
      {activeVisit && (
        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Active Visit - {activeVisit.customerName}
              </h3>
              <p className="text-sm text-gray-600">
                Started: {format(new Date(activeVisit.startTime!), 'HH:mm')} • 
                Duration: {Math.floor((Date.now() - new Date(activeVisit.startTime!).getTime()) / 60000)} minutes
              </p>
            </div>
            <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getVipSegmentBadge(activeVisit.customerVipSegment)}`}>
              {activeVisit.customerVipSegment.toUpperCase()}
            </span>
          </div>

          {/* Visit Activities */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <button
              onClick={() => handleVisitActivity('scan_cooler')}
              className="flex flex-col items-center p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50"
            >
              <QrCodeIcon className="h-8 w-8 text-blue-500 mb-2" />
              <span className="text-sm font-medium">Scan Cooler</span>
            </button>

            <button
              onClick={() => handleVisitActivity('survey')}
              className="flex flex-col items-center p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50"
            >
              <DocumentTextIcon className="h-8 w-8 text-purple-500 mb-2" />
              <span className="text-sm font-medium">Survey</span>
            </button>

            <button
              onClick={() => handleVisitActivity('delivery')}
              className="flex flex-col items-center p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50"
            >
              <CurrencyDollarIcon className="h-8 w-8 text-green-500 mb-2" />
              <span className="text-sm font-medium">Delivery/Invoice</span>
            </button>

            <button
              onClick={() => handleVisitActivity('payment')}
              className="flex flex-col items-center p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50"
            >
              <CurrencyDollarIcon className="h-8 w-8 text-orange-500 mb-2" />
              <span className="text-sm font-medium">Payment Collection</span>
            </button>

            <button
              onClick={() => handleVisitActivity('photo')}
              className="flex flex-col items-center p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50"
            >
              <CameraIcon className="h-8 w-8 text-indigo-500 mb-2" />
              <span className="text-sm font-medium">Take Photo</span>
            </button>

            <button
              onClick={() => handleEndVisit('Visit completed successfully', 'Customer satisfied')}
              className="flex flex-col items-center p-4 bg-red-50 rounded-lg border border-red-200 hover:bg-red-100"
            >
              <StopIcon className="h-8 w-8 text-red-500 mb-2" />
              <span className="text-sm font-medium text-red-700">End Visit</span>
            </button>
          </div>

          {/* Activity Timeline */}
          <div className="mt-6">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Activity Timeline</h4>
            <div className="space-y-2">
              {activeVisit.activities.map((activity, index) => (
                <div key={index} className="flex items-center space-x-3 text-sm">
                  <span className="text-gray-500">
                    {format(new Date(activity.timestamp), 'HH:mm')}
                  </span>
                  <span className="font-medium capitalize">
                    {activity.type.replace('_', ' ')}
                  </span>
                  {activity.notes && (
                    <span className="text-gray-600">- {activity.notes}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Nearby Customers */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Nearby Customers</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {nearbyCustomers.map((customer) => (
            <div key={customer.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-medium text-gray-900">{customer.name}</h4>
                  <p className="text-sm text-gray-500">{customer.address}</p>
                </div>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getVipSegmentBadge(customer.vipSegment)}`}>
                  {customer.vipSegment.toUpperCase()}
                </span>
              </div>
              
              <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
                <span>Last Visit: {customer.lastVisitDate ? format(new Date(customer.lastVisitDate), 'MMM dd') : 'Never'}</span>
                <span className="flex items-center">
                  <MapPinIcon className="h-4 w-4 mr-1" />
                  {(((customer.latitude - (currentLocation?.latitude || 0)) ** 2 + 
                    (customer.longitude - (currentLocation?.longitude || 0)) ** 2) ** 0.5 * 111).toFixed(1)} km
                </span>
              </div>

              <button
                onClick={() => {
                  setSelectedCustomer(customer)
                  setShowStartVisitModal(true)
                }}
                disabled={!!activeVisit}
                className="w-full btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Start Visit
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Visits */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Visits</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="table-header">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Purpose
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Activities
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order Value
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {visits.map((visit) => (
                <tr key={visit.id} className="hover:bg-gray-50">
                  <td className="table-cell">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{visit.customerName}</div>
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getVipSegmentBadge(visit.customerVipSegment)}`}>
                          {visit.customerVipSegment}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="text-sm text-gray-900">
                      {format(new Date(visit.createdAt), 'MMM dd, yyyy')}
                    </div>
                    <div className="text-sm text-gray-500">
                      {visit.startTime && format(new Date(visit.startTime), 'HH:mm')}
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="text-sm text-gray-900">
                      {visit.duration ? `${Math.floor(visit.duration / 60)} min` : '-'}
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="text-sm text-gray-900 capitalize">{visit.purpose}</div>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center">
                      {getVisitStatusIcon(visit.status)}
                      <span className="ml-2 text-sm text-gray-900 capitalize">
                        {visit.status.replace('_', ' ')}
                      </span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="text-sm text-gray-900">{visit.activities.length} activities</div>
                  </td>
                  <td className="table-cell">
                    <div className="text-sm font-medium text-gray-900">
                      ${visit.totalOrderValue.toLocaleString()}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Start Visit Modal */}
      {showStartVisitModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Start Customer Visit</h3>
              
              {selectedCustomer && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900">{selectedCustomer.name}</h4>
                  <p className="text-sm text-gray-600">{selectedCustomer.address}</p>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full mt-2 ${getVipSegmentBadge(selectedCustomer.vipSegment)}`}>
                    {selectedCustomer.vipSegment.toUpperCase()} Customer
                  </span>
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Visit Purpose
                </label>
                <select
                  value={visitPurpose}
                  onChange={(e) => setVisitPurpose(e.target.value)}
                  className="input-field"
                >
                  <option value="sales">Sales</option>
                  <option value="collection">Collection</option>
                  <option value="service">Service</option>
                  <option value="survey">Survey</option>
                  <option value="delivery">Delivery</option>
                  <option value="audit">Audit</option>
                </select>
              </div>

              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={() => setShowStartVisitModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStartVisit}
                  disabled={!selectedCustomer || !currentLocation}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Start Visit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default VisitManagement