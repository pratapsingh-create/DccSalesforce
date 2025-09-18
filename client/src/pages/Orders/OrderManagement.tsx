import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import { fetchOrders, createOrder } from '../../store/slices/ordersSlice'
import { mockCustomers, mockProducts, mockOrders } from '../../data/mockData'
import { useForm } from 'react-hook-form'
import {
  PlusIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  XMarkIcon,
  TrashIcon,
  TruckIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  CalendarIcon,
  UserIcon,
  BuildingStorefrontIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  PrinterIcon,
  ShareIcon,
  ChartBarIcon,
  CubeIcon,
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'

const OrderManagement: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { orders, loading } = useSelector((state: RootState) => state.orders)
  const { user } = useSelector((state: RootState) => state.auth)
  
  // Use mock data for comprehensive order management
  const orderData = {
    orders: mockOrders,
    customers: mockCustomers,
    products: mockProducts,
  }

  const [showFilters, setShowFilters] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedTab, setSelectedTab] = useState<'all' | 'pending' | 'confirmed' | 'shipped' | 'delivered'>('all')
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [showOrderDetails, setShowOrderDetails] = useState(false)
  const [orderItems, setOrderItems] = useState<Array<{
    productId: string
    productName: string
    productCode: string
    quantity: number
    unitPrice: number
    discount: number
    discountAmount: number
    tax: number
    taxAmount: number
    totalAmount: number
    batchNumber?: string
    expiryDate?: string
  }>>([])

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm()

  const watchCustomerId = watch('customerId')
  const selectedCustomer = orderData.customers.find(c => c.id === watchCustomerId)

  useEffect(() => {
    dispatch(fetchOrders())
  }, [dispatch])

  const addOrderItem = () => {
    setOrderItems([...orderItems, {
      productId: '',
      productName: '',
      productCode: '',
      quantity: 1,
      unitPrice: 0,
      discount: 0,
      discountAmount: 0,
      tax: 12,
      taxAmount: 0,
      totalAmount: 0,
    }])
  }

  const updateOrderItem = (index: number, field: string, value: any) => {
    const updatedItems = [...orderItems]
    updatedItems[index] = { ...updatedItems[index], [field]: value }
    
    if (field === 'productId') {
      const product = orderData.products.find(p => p.id === value)
      if (product) {
        updatedItems[index].productName = product.name
        updatedItems[index].productCode = product.code
        updatedItems[index].unitPrice = product.basePrice
        updatedItems[index].tax = product.taxRate
      }
    }
    
    // Calculate amounts
    const item = updatedItems[index]
    const subtotal = item.quantity * item.unitPrice
    item.discountAmount = (subtotal * item.discount) / 100
    const afterDiscount = subtotal - item.discountAmount
    item.taxAmount = (afterDiscount * item.tax) / 100
    item.totalAmount = afterDiscount + item.taxAmount
    
    setOrderItems(updatedItems)
  }

  const removeOrderItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index))
  }

  const calculateOrderTotals = () => {
    const subtotal = orderItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)
    const totalDiscountAmount = orderItems.reduce((sum, item) => sum + item.discountAmount, 0)
    const totalTaxAmount = orderItems.reduce((sum, item) => sum + item.taxAmount, 0)
    const grandTotal = orderItems.reduce((sum, item) => sum + item.totalAmount, 0)
    
    return { subtotal, totalDiscountAmount, totalTaxAmount, grandTotal }
  }

  const onSubmit = (data: any) => {
    const totals = calculateOrderTotals()
    
    const orderData = {
      customerId: data.customerId,
      customerName: selectedCustomer?.name || '',
      salesPersonId: user?.id || '',
      salesPersonName: `${user?.firstName} ${user?.lastName}`,
      orderDate: new Date().toISOString(),
      deliveryDate: data.deliveryDate,
      status: 'pending' as const,
      priority: data.priority,
      orderType: data.orderType,
      paymentMethod: data.paymentMethod,
      paymentTerms: data.paymentTerms,
      items: orderItems,
      subtotal: totals.subtotal,
      discountAmount: totals.totalDiscountAmount,
      taxAmount: totals.totalTaxAmount,
      shippingAmount: parseFloat(data.shippingAmount) || 0,
      totalAmount: totals.grandTotal + (parseFloat(data.shippingAmount) || 0),
      notes: data.notes,
      shippingAddress: {
        address: data.shippingAddress || selectedCustomer?.address || '',
        city: data.shippingCity || selectedCustomer?.city || '',
        state: data.shippingState || selectedCustomer?.state || '',
        zipCode: data.shippingZipCode || selectedCustomer?.zipCode || '',
        contactPerson: data.shippingContact || selectedCustomer?.contactPerson || '',
        phoneNumber: data.shippingPhone || selectedCustomer?.phoneNumber || '',
      },
      approvalStatus: totals.grandTotal > 10000 ? 'pending' : 'approved' as const,
    }

    console.log('Creating order:', orderData)
    dispatch(createOrder(orderData))
    setShowCreateModal(false)
    reset()
    setOrderItems([])
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'pending':
        return <ClockIcon className="h-5 w-5 text-yellow-500" />
      case 'shipped':
        return <TruckIcon className="h-5 w-5 text-blue-500" />
      case 'delivered':
        return <CheckCircleIcon className="h-5 w-5 text-green-600" />
      case 'cancelled':
        return <XCircleIcon className="h-5 w-5 text-red-500" />
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    }
    return colors[status as keyof typeof colors] || colors.pending
  }

  const getPriorityBadge = (priority: string) => {
    const colors = {
      urgent: 'bg-red-100 text-red-800',
      high: 'bg-orange-100 text-orange-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800',
    }
    return colors[priority as keyof typeof colors] || colors.medium
  }

  const orderSummary = {
    totalOrders: orderData.orders.length,
    pendingOrders: orderData.orders.filter(o => o.status === 'pending').length,
    confirmedOrders: orderData.orders.filter(o => o.status === 'confirmed').length,
    shippedOrders: orderData.orders.filter(o => o.status === 'shipped').length,
    deliveredOrders: orderData.orders.filter(o => o.status === 'delivered').length,
    totalRevenue: orderData.orders.reduce((sum, o) => sum + o.totalAmount, 0),
    avgOrderValue: orderData.orders.reduce((sum, o) => sum + o.totalAmount, 0) / orderData.orders.length,
    urgentOrders: orderData.orders.filter(o => o.priority === 'urgent').length,
  }

  const filteredOrders = selectedTab === 'all' ? orderData.orders : 
                        orderData.orders.filter(order => order.status === selectedTab)

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Order Management System</h1>
          <p className="text-gray-600 mt-1">Complete order lifecycle management with real-time tracking</p>
          <div className="flex items-center space-x-4 mt-2 text-sm">
            <span className="flex items-center text-green-600">
              <CheckCircleIcon className="h-4 w-4 mr-1" />
              {orderSummary.deliveredOrders} delivered today
            </span>
            <span className="flex items-center text-blue-600">
              <TruckIcon className="h-4 w-4 mr-1" />
              {orderSummary.shippedOrders} in transit
            </span>
            <span className="flex items-center text-orange-600">
              <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
              {orderSummary.urgentOrders} urgent orders
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center"
          >
            <FunnelIcon className="h-4 w-4 mr-2" />
            Advanced Filters
          </button>
          <button className="btn-secondary flex items-center">
            <ArrowPathIcon className="h-4 w-4 mr-2" />
            Sync Orders
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center shadow-lg"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Create Order
          </button>
        </div>
      </div>

      {/* Enhanced Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4">
        <div className="card bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <div className="flex items-center">
            <DocumentTextIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Total Orders</p>
              <p className="text-2xl font-bold">{orderSummary.totalOrders}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
          <div className="flex items-center">
            <ClockIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Pending</p>
              <p className="text-2xl font-bold">{orderSummary.pendingOrders}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-green-500 to-green-600 text-white">
          <div className="flex items-center">
            <CheckCircleIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Confirmed</p>
              <p className="text-2xl font-bold">{orderSummary.confirmedOrders}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-purple-500 to-purple-600 text-white">
          <div className="flex items-center">
            <TruckIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Shipped</p>
              <p className="text-2xl font-bold">{orderSummary.shippedOrders}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-emerald-500 to-emerald-600 text-white">
          <div className="flex items-center">
            <CheckCircleIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Delivered</p>
              <p className="text-2xl font-bold">{orderSummary.deliveredOrders}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-indigo-500 to-indigo-600 text-white">
          <div className="flex items-center">
            <CurrencyDollarIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Total Revenue</p>
              <p className="text-2xl font-bold">${(orderSummary.totalRevenue / 1000).toFixed(0)}K</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-pink-500 to-pink-600 text-white">
          <div className="flex items-center">
            <ChartBarIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Avg Order Value</p>
              <p className="text-2xl font-bold">${orderSummary.avgOrderValue.toFixed(0)}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-red-500 to-red-600 text-white">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Urgent Orders</p>
              <p className="text-2xl font-bold">{orderSummary.urgentOrders}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="card bg-gray-50 border-2 border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Advanced Order Filters</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Order Status</label>
              <select className="input-field">
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer Type</label>
              <select className="input-field">
                <option value="">All Types</option>
                <option value="chain_store">Chain Store</option>
                <option value="independent">Independent</option>
                <option value="wholesaler">Wholesaler</option>
                <option value="distributor">Distributor</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select className="input-field">
                <option value="">All Priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sales Person</label>
              <select className="input-field">
                <option value="">All Sales Persons</option>
                <option value="john_doe">John Doe</option>
                <option value="jane_smith">Jane Smith</option>
                <option value="mike_wilson">Mike Wilson</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <div className="flex space-x-2">
                <input type="date" className="input-field text-sm" />
                <input type="date" className="input-field text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Actions</label>
              <div className="flex space-x-2">
                <button className="btn-secondary text-sm flex-1">Clear</button>
                <button className="btn-primary text-sm flex-1">Apply</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Status Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'all', label: 'All Orders', count: orderSummary.totalOrders, icon: DocumentTextIcon },
            { key: 'pending', label: 'Pending', count: orderSummary.pendingOrders, icon: ClockIcon },
            { key: 'confirmed', label: 'Confirmed', count: orderSummary.confirmedOrders, icon: CheckCircleIcon },
            { key: 'shipped', label: 'Shipped', count: orderSummary.shippedOrders, icon: TruckIcon },
            { key: 'delivered', label: 'Delivered', count: orderSummary.deliveredOrders, icon: CheckCircleIcon },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSelectedTab(tab.key as any)}
              className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center ${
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

      {/* Enhanced Orders Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Order Details
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Customer Information
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Sales Person
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Financial Details
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Status & Priority
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Timeline
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[
                ...orderData.orders,
                { id: '2', orderNumber: 'ORD-2024-001246', customerId: '2', customerName: 'QuickMart Express', salesPersonId: '3', salesPersonName: 'John Doe', orderDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), deliveryDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), status: 'confirmed', priority: 'medium', orderType: 'regular', paymentMethod: 'credit', totalAmount: 8900, items: [{ productName: 'Pepsi Cola 500ml', quantity: 50 }], approvalStatus: 'approved' },
                { id: '3', orderNumber: 'ORD-2024-001245', customerId: '1', customerName: 'Metro Supermarket Chain', salesPersonId: '3', salesPersonName: 'John Doe', orderDate: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(), deliveryDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), status: 'shipped', priority: 'high', orderType: 'urgent', paymentMethod: 'cash', totalAmount: 32400, items: [{ productName: 'Coca-Cola Classic 500ml', quantity: 200 }], approvalStatus: 'approved' },
              ].map((order) => {
                const customer = orderData.customers.find(c => c.id === order.customerId)
                return (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                          <DocumentTextIcon className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-gray-900">{order.orderNumber}</div>
                          <div className="text-xs text-gray-500">{order.items.length} items • {order.orderType}</div>
                          <div className="text-xs text-gray-500">Payment: {order.paymentMethod}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center">
                          <BuildingStorefrontIcon className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                          <div className="text-xs text-gray-500">{customer?.type} • {customer?.city}</div>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            customer?.vipSegment === 'platinum' ? 'bg-purple-100 text-purple-800' :
                            customer?.vipSegment === 'gold' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {customer?.vipSegment?.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                          <UserIcon className="h-3 w-3 text-gray-600" />
                        </div>
                        <div className="text-sm text-gray-900">{order.salesPersonName}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-lg font-bold text-gray-900">${order.totalAmount.toLocaleString()}</div>
                        <div className="text-xs text-gray-500">Subtotal: ${(order.totalAmount * 0.85).toFixed(0)}</div>
                        <div className="text-xs text-gray-500">Tax: ${(order.totalAmount * 0.12).toFixed(0)}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(order.status)}`}>
                          {getStatusIcon(order.status)}
                          <span className="ml-1">{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                        </span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityBadge(order.priority)}`}>
                          {order.priority.toUpperCase()}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm text-gray-900">
                          Order: {format(new Date(order.orderDate), 'MMM dd, yyyy')}
                        </div>
                        <div className="text-xs text-gray-500">
                          Delivery: {format(new Date(order.deliveryDate), 'MMM dd, yyyy')}
                        </div>
                        <div className="text-xs text-gray-500">
                          {format(new Date(order.orderDate), 'HH:mm')}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setSelectedOrder(order)
                            setShowOrderDetails(true)
                          }}
                          className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50">
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-green-600 rounded-lg hover:bg-green-50">
                          <PrinterIcon className="h-4 w-4" />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-purple-600 rounded-lg hover:bg-purple-50">
                          <ShareIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Comprehensive Order Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-5 mx-auto p-5 border w-11/12 max-w-6xl shadow-2xl rounded-xl bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Create New Order</h3>
                  <p className="text-gray-600">Complete order management with customer and product details</p>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Customer & Order Information */}
                <div className="bg-blue-50 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <UserIcon className="h-5 w-5 mr-2 text-blue-600" />
                    Customer & Order Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Customer *
                      </label>
                      <select
                        {...register('customerId', { required: 'Customer is required' })}
                        className="input-field"
                      >
                        <option value="">Select Customer</option>
                        {orderData.customers.map((customer) => (
                          <option key={customer.id} value={customer.id}>
                            {customer.name} - {customer.code}
                          </option>
                        ))}
                      </select>
                      {errors.customerId && (
                        <p className="mt-1 text-sm text-red-600">{errors.customerId.message}</p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Order Type
                      </label>
                      <select
                        {...register('orderType')}
                        className="input-field"
                      >
                        <option value="regular">Regular Order</option>
                        <option value="urgent">Urgent Order</option>
                        <option value="sample">Sample Order</option>
                        <option value="replacement">Replacement Order</option>
                        <option value="promotional">Promotional Order</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Priority Level
                      </label>
                      <select
                        {...register('priority')}
                        className="input-field"
                      >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                        <option value="urgent">Urgent Priority</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Delivery Date *
                      </label>
                      <input
                        type="date"
                        {...register('deliveryDate', { required: 'Delivery date is required' })}
                        className="input-field"
                        min={new Date().toISOString().split('T')[0]}
                      />
                      {errors.deliveryDate && (
                        <p className="mt-1 text-sm text-red-600">{errors.deliveryDate.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Payment Method
                      </label>
                      <select
                        {...register('paymentMethod')}
                        className="input-field"
                      >
                        <option value="cash">Cash on Delivery</option>
                        <option value="credit">Credit Terms</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="cheque">Cheque</option>
                        <option value="advance">Advance Payment</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Payment Terms
                      </label>
                      <select
                        {...register('paymentTerms')}
                        className="input-field"
                      >
                        <option value="immediate">Immediate</option>
                        <option value="net_7">Net 7 Days</option>
                        <option value="net_15">Net 15 Days</option>
                        <option value="net_30">Net 30 Days</option>
                        <option value="net_60">Net 60 Days</option>
                        <option value="net_90">Net 90 Days</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Delivery Time Slot
                      </label>
                      <select
                        {...register('deliveryTimeSlot')}
                        className="input-field"
                      >
                        <option value="">Any Time</option>
                        <option value="morning">Morning (8AM - 12PM)</option>
                        <option value="afternoon">Afternoon (12PM - 5PM)</option>
                        <option value="evening">Evening (5PM - 8PM)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Shipping Amount
                      </label>
                      <input
                        {...register('shippingAmount')}
                        type="number"
                        step="0.01"
                        className="input-field"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  {/* Customer Details Display */}
                  {selectedCustomer && (
                    <div className="mt-4 p-4 bg-white rounded-lg border border-blue-200">
                      <h5 className="font-medium text-gray-900 mb-2">Customer Details</h5>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Contact Person: <span className="font-medium">{selectedCustomer.contactPerson}</span></p>
                          <p className="text-gray-600">Phone: <span className="font-medium">{selectedCustomer.phoneNumber}</span></p>
                        </div>
                        <div>
                          <p className="text-gray-600">Credit Limit: <span className="font-medium">${selectedCustomer.creditLimit.toLocaleString()}</span></p>
                          <p className="text-gray-600">Available Credit: <span className="font-medium text-green-600">${selectedCustomer.availableCredit.toLocaleString()}</span></p>
                        </div>
                        <div>
                          <p className="text-gray-600">VIP Segment: <span className={`font-medium ${
                            selectedCustomer.vipSegment === 'platinum' ? 'text-purple-600' :
                            selectedCustomer.vipSegment === 'gold' ? 'text-yellow-600' :
                            'text-gray-600'
                          }`}>{selectedCustomer.vipSegment.toUpperCase()}</span></p>
                          <p className="text-gray-600">Payment Terms: <span className="font-medium">{selectedCustomer.paymentTerms} days</span></p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Order Items Section */}
                <div className="bg-green-50 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                      <CubeIcon className="h-5 w-5 mr-2 text-green-600" />
                      Order Items
                    </h4>
                    <button
                      type="button"
                      onClick={addOrderItem}
                      className="btn-primary text-sm flex items-center"
                    >
                      <PlusIcon className="h-4 w-4 mr-1" />
                      Add Item
                    </button>
                  </div>

                  <div className="space-y-4">
                    {orderItems.map((item, index) => (
                      <div key={index} className="bg-white rounded-lg border border-gray-200 p-4">
                        <div className="grid grid-cols-1 md:grid-cols-8 gap-3">
                          <div className="md:col-span-2">
                            <label className="block text-xs font-medium text-gray-700 mb-1">Product *</label>
                            <select
                              value={item.productId}
                              onChange={(e) => updateOrderItem(index, 'productId', e.target.value)}
                              className="input-field text-sm"
                              required
                            >
                              <option value="">Select Product</option>
                              {orderData.products.map((product) => (
                                <option key={product.id} value={product.id}>
                                  {product.name} - ${product.basePrice}
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Quantity *</label>
                            <input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateOrderItem(index, 'quantity', parseInt(e.target.value) || 0)}
                              className="input-field text-sm"
                              min="1"
                              required
                            />
                          </div>
                          
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Unit Price</label>
                            <input
                              type="number"
                              value={item.unitPrice}
                              onChange={(e) => updateOrderItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                              className="input-field text-sm"
                              step="0.01"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Discount %</label>
                            <input
                              type="number"
                              value={item.discount}
                              onChange={(e) => updateOrderItem(index, 'discount', parseFloat(e.target.value) || 0)}
                              className="input-field text-sm"
                              min="0"
                              max="100"
                              step="0.1"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Tax %</label>
                            <input
                              type="number"
                              value={item.tax}
                              onChange={(e) => updateOrderItem(index, 'tax', parseFloat(e.target.value) || 0)}
                              className="input-field text-sm"
                              step="0.1"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Line Total</label>
                            <input
                              type="text"
                              value={`$${item.totalAmount.toFixed(2)}`}
                              readOnly
                              className="input-field text-sm bg-gray-50 font-medium"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Batch Number</label>
                            <input
                              type="text"
                              value={item.batchNumber || ''}
                              onChange={(e) => updateOrderItem(index, 'batchNumber', e.target.value)}
                              className="input-field text-sm"
                              placeholder="Auto-assign"
                            />
                          </div>
                          
                          <div className="flex items-end">
                            <button
                              type="button"
                              onClick={() => removeOrderItem(index)}
                              className="p-2 text-red-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Summary */}
                  {orderItems.length > 0 && (
                    <div className="mt-6 bg-white rounded-lg border border-gray-200 p-6">
                      <h5 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Subtotal:</span>
                            <span className="font-medium">${calculateOrderTotals().subtotal.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total Discount:</span>
                            <span className="font-medium text-red-600">-${calculateOrderTotals().totalDiscountAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total Tax:</span>
                            <span className="font-medium">${calculateOrderTotals().totalTaxAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Shipping:</span>
                            <span className="font-medium">${watch('shippingAmount') || '0.00'}</span>
                          </div>
                          <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-3">
                            <span>Grand Total:</span>
                            <span className="text-primary-600">
                              ${(calculateOrderTotals().grandTotal + (parseFloat(watch('shippingAmount')) || 0)).toFixed(2)}
                            </span>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="text-sm">
                            <span className="text-gray-600">Total Items: </span>
                            <span className="font-medium">{orderItems.reduce((sum, item) => sum + item.quantity, 0)} units</span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-600">Product Lines: </span>
                            <span className="font-medium">{orderItems.length}</span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-600">Average Discount: </span>
                            <span className="font-medium">
                              {orderItems.length > 0 ? (orderItems.reduce((sum, item) => sum + item.discount, 0) / orderItems.length).toFixed(1) : 0}%
                            </span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-600">Estimated Margin: </span>
                            <span className="font-medium text-green-600">
                              {orderItems.length > 0 ? 
                                ((calculateOrderTotals().grandTotal - orderItems.reduce((sum, item) => {
                                  const product = orderData.products.find(p => p.id === item.productId)
                                  return sum + (item.quantity * (product?.marginInfo.costPrice || 0))
                                }, 0)) / calculateOrderTotals().grandTotal * 100).toFixed(1) : 0}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Shipping Information */}
                <div className="bg-purple-50 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <TruckIcon className="h-5 w-5 mr-2 text-purple-600" />
                    Shipping & Delivery Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h5 className="font-medium text-gray-900">Shipping Address</h5>
                      <div className="space-y-3">
                        <input
                          {...register('shippingAddress')}
                          type="text"
                          className="input-field"
                          placeholder="Street Address"
                          defaultValue={selectedCustomer?.address}
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            {...register('shippingCity')}
                            type="text"
                            className="input-field"
                            placeholder="City"
                            defaultValue={selectedCustomer?.city}
                          />
                          <input
                            {...register('shippingState')}
                            type="text"
                            className="input-field"
                            placeholder="State"
                            defaultValue={selectedCustomer?.state}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            {...register('shippingZipCode')}
                            type="text"
                            className="input-field"
                            placeholder="ZIP Code"
                            defaultValue={selectedCustomer?.zipCode}
                          />
                          <select
                            {...register('shippingCountry')}
                            className="input-field"
                          >
                            <option value="USA">United States</option>
                            <option value="Canada">Canada</option>
                            <option value="Mexico">Mexico</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h5 className="font-medium text-gray-900">Contact Information</h5>
                      <div className="space-y-3">
                        <input
                          {...register('shippingContact')}
                          type="text"
                          className="input-field"
                          placeholder="Contact Person"
                          defaultValue={selectedCustomer?.contactPerson}
                        />
                        <input
                          {...register('shippingPhone')}
                          type="tel"
                          className="input-field"
                          placeholder="Phone Number"
                          defaultValue={selectedCustomer?.phoneNumber}
                        />
                        <input
                          {...register('shippingEmail')}
                          type="email"
                          className="input-field"
                          placeholder="Email Address"
                          defaultValue={selectedCustomer?.email}
                        />
                        <textarea
                          {...register('deliveryInstructions')}
                          rows={3}
                          className="input-field"
                          placeholder="Special delivery instructions"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Information */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <DocumentTextIcon className="h-5 w-5 mr-2 text-gray-600" />
                    Additional Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Order Notes
                      </label>
                      <textarea
                        {...register('notes')}
                        rows={4}
                        className="input-field"
                        placeholder="Internal notes, special instructions, or comments about this order"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Customer Reference
                      </label>
                      <input
                        {...register('customerReference')}
                        type="text"
                        className="input-field"
                        placeholder="Customer's PO number or reference"
                      />
                      
                      <label className="block text-sm font-medium text-gray-700 mb-1 mt-3">
                        Sales Representative Notes
                      </label>
                      <textarea
                        {...register('salesNotes')}
                        rows={2}
                        className="input-field"
                        placeholder="Notes from sales representative"
                      />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    Order will be created with status: <span className="font-medium">Pending</span>
                    {calculateOrderTotals().grandTotal > 10000 && (
                      <span className="text-orange-600 ml-2">• Requires approval ({'>'}$10,000)</span>
                    )}
                  </div>
                  <div className="flex items-center space-x-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateModal(false)
                        reset()
                        setOrderItems([])
                      }}
                      className="btn-secondary px-6 py-3"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn-secondary px-6 py-3"
                    >
                      Save as Draft
                    </button>
                    <button
                      type="submit"
                      disabled={orderItems.length === 0}
                      className="btn-primary px-6 py-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Create Order
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {showOrderDetails && selectedOrder && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-5 mx-auto p-5 border w-11/12 max-w-5xl shadow-2xl rounded-xl bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{selectedOrder.orderNumber}</h3>
                  <p className="text-gray-600">{selectedOrder.customerName} • {format(new Date(selectedOrder.orderDate), 'MMM dd, yyyy')}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(selectedOrder.status)}`}>
                    {getStatusIcon(selectedOrder.status)}
                    <span className="ml-1">{selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}</span>
                  </span>
                  <button
                    onClick={() => setShowOrderDetails(false)}
                    className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  {/* Order Items */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-4">Order Items</h4>
                    <div className="space-y-3">
                      {selectedOrder.items.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                              <CubeIcon className="h-4 w-4 text-primary-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{item.productName}</p>
                              <p className="text-xs text-gray-500">{item.productCode} • Batch: {item.batchNumber}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">
                              {item.quantity} × ${item.unitPrice.toFixed(2)} = ${item.totalAmount.toFixed(2)}
                            </p>
                            <p className="text-xs text-gray-500">
                              Discount: {item.discount}% • Tax: {item.tax}%
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-4">Shipping Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 mb-1">Delivery Address:</p>
                        <p className="font-medium">{selectedOrder.shippingAddress.address}</p>
                        <p className="font-medium">{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zipCode}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 mb-1">Contact Information:</p>
                        <p className="font-medium">{selectedOrder.shippingAddress.contactPerson}</p>
                        <p className="font-medium">{selectedOrder.shippingAddress.phoneNumber}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Order Summary */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-4">Financial Summary</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Subtotal:</span>
                        <span className="font-medium">${selectedOrder.subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Discount:</span>
                        <span className="font-medium text-red-600">-${selectedOrder.discountAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tax:</span>
                        <span className="font-medium">${selectedOrder.taxAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Shipping:</span>
                        <span className="font-medium">${selectedOrder.shippingAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2">
                        <span>Total:</span>
                        <span className="text-primary-600">${selectedOrder.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Order Status */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-4">Order Status</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Current Status:</span>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedOrder.status)}`}>
                          {selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Priority:</span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityBadge(selectedOrder.priority)}`}>
                          {selectedOrder.priority.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Approval Status:</span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          selectedOrder.approvalStatus === 'approved' ? 'bg-green-100 text-green-800' :
                          selectedOrder.approvalStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {selectedOrder.approvalStatus.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-4">Quick Actions</h4>
                    <div className="space-y-2">
                      <button className="w-full btn-primary text-sm">
                        <PrinterIcon className="h-4 w-4 mr-2" />
                        Print Order
                      </button>
                      <button className="w-full btn-secondary text-sm">
                        <ShareIcon className="h-4 w-4 mr-2" />
                        Share Order
                      </button>
                      <button className="w-full btn-secondary text-sm">
                        <PencilIcon className="h-4 w-4 mr-2" />
                        Edit Order
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OrderManagement