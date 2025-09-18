import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  fetchProducts,
  fetchBatches,
  fetchSerialNumbers,
  fetchStocks,
  fetchInventoryValuation,
  fetchExpiryAlerts,
  createBatch,
  createSerialNumbers,
  createStockTransfer,
  calculateInventoryValuation,
  acknowledgeExpiryAlert,
} from '../../store/slices/inventorySlice'
import {
  PlusIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  CubeIcon,
  ArrowRightIcon,
  QrCodeIcon,
  DocumentTextIcon,
  CalculatorIcon,
  BellIcon,
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

const AdvancedInventoryManagement: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const {
    products,
    batches,
    serialNumbers,
    stockTransfers,
    inventoryValuation,
    expiryAlerts,
    loading,
  } = useSelector((state: RootState) => state.inventory)
  const { user } = useSelector((state: RootState) => state.auth)
  
  const [selectedTab, setSelectedTab] = useState<'batches' | 'serials' | 'transfers' | 'valuation' | 'alerts'>('batches')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [modalType, setModalType] = useState<'batch' | 'serial' | 'transfer'>('batch')

  useEffect(() => {
    dispatch(fetchProducts())
    dispatch(fetchBatches())
    dispatch(fetchSerialNumbers())
    dispatch(fetchStocks())
    dispatch(fetchInventoryValuation())
    dispatch(fetchExpiryAlerts())
  }, [dispatch])

  const getExpiryAlertBadge = (alertLevel: string) => {
    const colors = {
      warning: 'bg-yellow-100 text-yellow-800',
      critical: 'bg-orange-100 text-orange-800',
      expired: 'bg-red-100 text-red-800',
    }
    return colors[alertLevel as keyof typeof colors] || colors.warning
  }

  const getTransferStatusBadge = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      in_transit: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    }
    return colors[status as keyof typeof colors] || colors.pending
  }

  const inventorySummary = {
    totalProducts: products.length,
    batchTrackedProducts: products.filter(p => p.trackBatches).length,
    serialTrackedProducts: products.filter(p => p.trackSerialNumbers).length,
    nearExpiryItems: expiryAlerts.filter(a => a.alertLevel === 'warning').length,
    expiredItems: expiryAlerts.filter(a => a.alertLevel === 'expired').length,
    pendingTransfers: stockTransfers.filter(t => t.status === 'pending').length,
  }

  const valuationData = {
    labels: inventoryValuation.map(v => v.productName),
    datasets: [
      {
        label: 'Inventory Value',
        data: inventoryValuation.map(v => v.totalValue),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
      },
    ],
  }

  const expiryTrendData = {
    labels: ['This Week', 'Next Week', '2 Weeks', '3 Weeks', '1 Month+'],
    datasets: [
      {
        label: 'Items Expiring',
        data: [12, 8, 15, 6, 3],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
      },
    ],
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Advanced Inventory Management</h1>
          <p className="text-gray-600">Batch tracking, serial numbers, transfers, and valuation</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => dispatch(calculateInventoryValuation({
              method: 'WEIGHTED_AVERAGE',
              asOfDate: new Date().toISOString().split('T')[0]
            }))}
            className="btn-secondary flex items-center"
          >
            <CalculatorIcon className="h-4 w-4 mr-2" />
            Recalculate Valuation
          </button>
          <button
            onClick={() => {
              setModalType('batch')
              setShowCreateModal(true)
            }}
            className="btn-primary flex items-center"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Batch/Serial
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500">
              <CubeIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{inventorySummary.totalProducts}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <DocumentTextIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Batch Tracked</p>
              <p className="text-2xl font-bold text-gray-900">{inventorySummary.batchTrackedProducts}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-500">
              <QrCodeIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Serial Tracked</p>
              <p className="text-2xl font-bold text-gray-900">{inventorySummary.serialTrackedProducts}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-500">
              <ClockIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Near Expiry</p>
              <p className="text-2xl font-bold text-gray-900">{inventorySummary.nearExpiryItems}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-red-500">
              <ExclamationTriangleIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Expired Items</p>
              <p className="text-2xl font-bold text-gray-900">{inventorySummary.expiredItems}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-orange-500">
              <ArrowRightIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Transfers</p>
              <p className="text-2xl font-bold text-gray-900">{inventorySummary.pendingTransfers}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Inventory Valuation by Product</h3>
          <div className="h-64">
            <Bar
              data={valuationData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: function(value) {
                        return '$' + value.toLocaleString()
                      }
                    }
                  },
                },
              }}
            />
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Expiry Trend Analysis</h3>
          <div className="h-64">
            <Line
              data={expiryTrendData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'batches', label: 'Batch/Lot Tracking', count: batches.length },
            { key: 'serials', label: 'Serial Numbers', count: serialNumbers.length },
            { key: 'transfers', label: 'Stock Transfers', count: stockTransfers.length },
            { key: 'valuation', label: 'Inventory Valuation', count: inventoryValuation.length },
            { key: 'alerts', label: 'Expiry Alerts', count: expiryAlerts.length },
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
      {selectedTab === 'batches' && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="table-header">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Batch/Lot Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Manufacturing Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Expiry Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Remaining
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Supplier
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {batches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="text-sm font-medium text-gray-900">
                        {products.find(p => p.id === batch.productId)?.name}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{batch.batchNumber}</div>
                      <div className="text-sm text-gray-500">{batch.lotNumber}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">
                        {format(new Date(batch.manufacturingDate), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">
                        {format(new Date(batch.expiryDate), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{batch.quantity}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm font-medium text-gray-900">{batch.remainingQuantity}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{batch.supplierName}</div>
                    </td>
                    <td className="table-cell">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        batch.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {batch.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedTab === 'alerts' && (
        <div className="space-y-4">
          {expiryAlerts.map((alert) => (
            <div key={alert.id} className={`card border-l-4 ${
              alert.alertLevel === 'expired' ? 'border-red-500' :
              alert.alertLevel === 'critical' ? 'border-orange-500' :
              'border-yellow-500'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-full ${
                    alert.alertLevel === 'expired' ? 'bg-red-100' :
                    alert.alertLevel === 'critical' ? 'bg-orange-100' :
                    'bg-yellow-100'
                  }`}>
                    {alert.alertLevel === 'expired' ? (
                      <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />
                    ) : (
                      <BellIcon className="h-5 w-5 text-orange-600" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">{alert.productName}</h4>
                    <p className="text-sm text-gray-600">
                      Batch: {alert.batchNumber} • Location: {alert.locationName}
                    </p>
                    <p className="text-sm text-gray-500">
                      Quantity: {alert.quantity} • 
                      {alert.alertLevel === 'expired' ? ' Expired' : ` Expires in ${alert.daysToExpiry} days`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getExpiryAlertBadge(alert.alertLevel)}`}>
                    {alert.alertLevel.toUpperCase()}
                  </span>
                  {!alert.isAcknowledged && (
                    <button
                      onClick={() => dispatch(acknowledgeExpiryAlert(alert.id))}
                      className="btn-secondary text-sm"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedTab === 'valuation' && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="table-header">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Average Cost
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Updated
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {inventoryValuation.map((valuation) => (
                  <tr key={valuation.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="text-sm font-medium text-gray-900">{valuation.productName}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{valuation.locationName}</div>
                    </td>
                    <td className="table-cell">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {valuation.method}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{valuation.currentStock}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm font-medium text-gray-900">
                        ${valuation.averageCost.toFixed(2)}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm font-bold text-gray-900">
                        ${valuation.totalValue.toLocaleString()}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-500">
                        {format(new Date(valuation.lastUpdated), 'MMM dd, yyyy HH:mm')}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdvancedInventoryManagement