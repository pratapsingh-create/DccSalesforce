import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import { fetchProducts, fetchStocks } from '../../store/slices/inventorySlice'
import { mockProducts, mockInventoryStock } from '../../data/mockData'
import { useForm } from 'react-hook-form'
import {
  CubeIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  FunnelIcon,
  ArrowPathIcon,
  EyeIcon,
  PencilIcon,
  XMarkIcon,
  TrashIcon,
  QrCodeIcon,
  DocumentTextIcon,
  CameraIcon,
  ClockIcon,
  CheckCircleIcon,
  TruckIcon,
  BuildingStorefrontIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  TagIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  BeakerIcon,
  FireIcon,
  SnowflakeIcon,
  ScaleIcon,
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

const InventoryManagement: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { products, stocks, loading } = useSelector((state: RootState) => state.inventory)
  const [showFilters, setShowFilters] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedTab, setSelectedTab] = useState<'overview' | 'products' | 'stock' | 'movements' | 'analytics'>('overview')
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [showProductDetails, setShowProductDetails] = useState(false)

  // Use mock data for comprehensive inventory
  const inventoryData = {
    products: mockProducts,
    stocks: mockInventoryStock,
  }

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm()

  const watchTrackBatches = watch('trackBatches')
  const watchTrackSerialNumbers = watch('trackSerialNumbers')
  const watchIsHazardous = watch('isHazardous')
  const watchCategory = watch('category')

  useEffect(() => {
    dispatch(fetchProducts())
    dispatch(fetchStocks())
  }, [dispatch])

  const onSubmit = (data: any) => {
    const productData = {
      name: data.name,
      code: data.code,
      description: data.description,
      category: data.category,
      subCategory: data.subCategory,
      brand: data.brand,
      manufacturer: data.manufacturer,
      countryOfOrigin: data.countryOfOrigin,
      unitOfMeasure: data.unitOfMeasure,
      basePrice: parseFloat(data.basePrice),
      mrp: parseFloat(data.mrp),
      taxRate: parseFloat(data.taxRate),
      hsCode: data.hsCode,
      barcode: data.barcode,
      qrCode: data.qrCode,
      weight: parseFloat(data.weight),
      dimensions: {
        length: parseFloat(data.length),
        width: parseFloat(data.width),
        height: parseFloat(data.height),
      },
      volume: parseFloat(data.volume),
      packagingType: data.packagingType,
      storageConditions: data.storageConditions,
      temperatureRange: {
        min: parseFloat(data.tempMin),
        max: parseFloat(data.tempMax),
      },
      shelfLife: parseInt(data.shelfLife),
      minimumShelfLife: parseInt(data.minimumShelfLife),
      nutritionalInfo: {
        calories: parseInt(data.calories) || 0,
        sugar: parseInt(data.sugar) || 0,
        sodium: parseInt(data.sodium) || 0,
        caffeine: parseInt(data.caffeine) || 0,
      },
      ingredients: data.ingredients,
      allergens: data.allergens?.split(',').map((a: string) => a.trim()) || [],
      certifications: data.certifications?.split(',').map((c: string) => c.trim()) || [],
      trackBatches: data.trackBatches,
      trackSerialNumbers: data.trackSerialNumbers,
      isActive: true,
      isHazardous: data.isHazardous,
      hazardClass: data.hazardClass,
      supplierInfo: {
        supplierId: data.supplierId,
        supplierName: data.supplierName,
        leadTime: parseInt(data.leadTime),
        minimumOrderQuantity: parseInt(data.minimumOrderQuantity),
      },
      marginInfo: {
        costPrice: parseFloat(data.costPrice),
        grossMargin: parseFloat(data.grossMargin),
        distributorMargin: parseFloat(data.distributorMargin),
        retailerMargin: parseFloat(data.retailerMargin),
      },
      promotionalInfo: {
        isPromotional: data.isPromotional,
        promotionStartDate: data.promotionStartDate,
        promotionEndDate: data.promotionEndDate,
        promotionalPrice: parseFloat(data.promotionalPrice) || null,
      },
    }

    console.log('Creating product:', productData)
    setShowCreateModal(false)
    reset()
  }

  const inventorySummary = {
    totalProducts: inventoryData.products.length,
    activeProducts: inventoryData.products.filter(p => p.isActive).length,
    lowStockItems: inventoryData.stocks.filter(s => s.currentStock <= s.minimumStock).length,
    outOfStockItems: inventoryData.stocks.filter(s => s.currentStock === 0).length,
    totalStockValue: inventoryData.stocks.reduce((sum, s) => sum + s.stockValue, 0),
    averageTurnover: inventoryData.stocks.reduce((sum, s) => sum + s.turnoverRate, 0) / inventoryData.stocks.length,
    expiringItems: 15,
    batchTrackedProducts: inventoryData.products.filter(p => p.trackBatches).length,
  }

  const stockStatusData = {
    labels: ['In Stock', 'Low Stock', 'Out of Stock', 'Overstocked'],
    datasets: [
      {
        data: [
          inventoryData.stocks.filter(s => s.currentStock > s.minimumStock && s.currentStock < s.maximumStock).length,
          inventoryData.stocks.filter(s => s.currentStock <= s.minimumStock && s.currentStock > 0).length,
          inventoryData.stocks.filter(s => s.currentStock === 0).length,
          inventoryData.stocks.filter(s => s.currentStock > s.maximumStock).length,
        ],
        backgroundColor: ['#10B981', '#F59E0B', '#EF4444', '#8B5CF6'],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  }

  const categoryValueData = {
    labels: ['Carbonated Drinks', 'Energy Drinks', 'Juices', 'Water', 'Others'],
    datasets: [
      {
        label: 'Stock Value',
        data: [2500000, 1800000, 1200000, 800000, 600000],
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
    ],
  }

  const getStockStatusBadge = (stock: any) => {
    if (stock.currentStock === 0) {
      return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Out of Stock</span>
    } else if (stock.currentStock <= stock.minimumStock) {
      return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800">Low Stock</span>
    } else if (stock.currentStock > stock.maximumStock) {
      return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">Overstocked</span>
    } else {
      return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">In Stock</span>
    }
  }

  const getStockStatusColor = (stock: any) => {
    if (stock.currentStock === 0) return 'border-l-red-500'
    if (stock.currentStock <= stock.minimumStock) return 'border-l-orange-500'
    if (stock.currentStock > stock.maximumStock) return 'border-l-purple-500'
    return 'border-l-green-500'
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Advanced Inventory Management</h1>
          <p className="text-gray-600 mt-1">Complete inventory control with real-time tracking and analytics</p>
          <div className="flex items-center space-x-4 mt-2 text-sm">
            <span className="flex items-center text-green-600">
              <CheckCircleIcon className="h-4 w-4 mr-1" />
              System Online
            </span>
            <span className="flex items-center text-blue-600">
              <ClockIcon className="h-4 w-4 mr-1" />
              Last Update: {format(new Date(), 'HH:mm:ss')}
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
            Sync Stock
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center shadow-lg"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Product
          </button>
        </div>
      </div>

      {/* Enhanced Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4">
        <div className="card bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <div className="flex items-center">
            <CubeIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Total Products</p>
              <p className="text-2xl font-bold">{inventorySummary.totalProducts}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-green-500 to-green-600 text-white">
          <div className="flex items-center">
            <CheckCircleIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Active Products</p>
              <p className="text-2xl font-bold">{inventorySummary.activeProducts}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Low Stock</p>
              <p className="text-2xl font-bold">{inventorySummary.lowStockItems}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-red-500 to-red-600 text-white">
          <div className="flex items-center">
            <XMarkIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Out of Stock</p>
              <p className="text-2xl font-bold">{inventorySummary.outOfStockItems}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-purple-500 to-purple-600 text-white">
          <div className="flex items-center">
            <CurrencyDollarIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Stock Value</p>
              <p className="text-2xl font-bold">${(inventorySummary.totalStockValue / 1000).toFixed(0)}K</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-indigo-500 to-indigo-600 text-white">
          <div className="flex items-center">
            <ArrowPathIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Avg Turnover</p>
              <p className="text-2xl font-bold">{inventorySummary.averageTurnover.toFixed(1)}x</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
          <div className="flex items-center">
            <ClockIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Expiring Soon</p>
              <p className="text-2xl font-bold">{inventorySummary.expiringItems}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-teal-500 to-teal-600 text-white">
          <div className="flex items-center">
            <DocumentTextIcon className="h-8 w-8 mr-3" />
            <div>
              <p className="text-sm opacity-90">Batch Tracked</p>
              <p className="text-2xl font-bold">{inventorySummary.batchTrackedProducts}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="card bg-gray-50 border-2 border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Advanced Inventory Filters</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select className="input-field">
                <option value="">All Categories</option>
                <option value="carbonated">Carbonated Soft Drinks</option>
                <option value="energy">Energy Drinks</option>
                <option value="juice">Fruit Juices</option>
                <option value="water">Water</option>
                <option value="dairy">Dairy Products</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
              <select className="input-field">
                <option value="">All Brands</option>
                <option value="coca-cola">Coca-Cola</option>
                <option value="pepsi">Pepsi</option>
                <option value="sprite">Sprite</option>
                <option value="fanta">Fanta</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock Status</label>
              <select className="input-field">
                <option value="">All Status</option>
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
                <option value="overstocked">Overstocked</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <select className="input-field">
                <option value="">All Locations</option>
                <option value="warehouse">Main Warehouse</option>
                <option value="depot1">Depot 1</option>
                <option value="depot2">Depot 2</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price Range</label>
              <div className="flex space-x-2">
                <input type="number" placeholder="Min" className="input-field text-sm" />
                <input type="number" placeholder="Max" className="input-field text-sm" />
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

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'overview', label: 'Overview', icon: ChartBarIcon, count: null },
            { key: 'products', label: 'Products', icon: CubeIcon, count: inventoryData.products.length },
            { key: 'stock', label: 'Stock Levels', icon: BuildingStorefrontIcon, count: inventoryData.stocks.length },
            { key: 'movements', label: 'Stock Movements', icon: TruckIcon, count: 45 },
            { key: 'analytics', label: 'Analytics', icon: ChartBarIcon, count: null },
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
              {tab.count && (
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
      {selectedTab === 'overview' && (
        <div className="space-y-6">
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Stock Status Distribution</h3>
              <div className="h-64">
                <Doughnut
                  data={stockStatusData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom' as const,
                      },
                    },
                  }}
                />
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Category-wise Stock Value</h3>
              <div className="h-64">
                <Bar
                  data={categoryValueData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: false,
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          callback: function(value) {
                            return '$' + (Number(value) / 1000000).toFixed(1) + 'M'
                          }
                        }
                      },
                    },
                  }}
                />
              </div>
            </div>
          </div>

          {/* Critical Alerts */}
          <div className="card bg-red-50 border-red-200">
            <h3 className="text-lg font-semibold text-red-900 mb-4">Critical Inventory Alerts</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-200">
                <div className="flex items-center space-x-3">
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Coca-Cola Classic 500ml - Critical Low Stock</p>
                    <p className="text-xs text-gray-600">Current: 250 units | Minimum: 500 units | Reorder: 800 units</p>
                  </div>
                </div>
                <button className="btn-primary text-sm">Reorder Now</button>
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-200">
                <div className="flex items-center space-x-3">
                  <ClockIcon className="h-5 w-5 text-orange-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Pepsi Cola 500ml - Expiring Soon</p>
                    <p className="text-xs text-gray-600">Batch PC240110001 expires in 15 days | Quantity: 800 units</p>
                  </div>
                </div>
                <button className="btn-secondary text-sm">Create Promotion</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'products' && (
        <div className="space-y-6">
          {/* Products Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {inventoryData.products.map((product) => (
              <div key={product.id} className="card hover:shadow-xl transition-all duration-300 cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                      <CubeIcon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-sm text-gray-500">{product.code} • {product.brand}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {product.trackBatches && (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        Batch Tracked
                      </span>
                    )}
                    {product.isActive ? (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                        Inactive
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Category</p>
                      <p className="font-medium">{product.category}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Sub-Category</p>
                      <p className="font-medium">{product.subCategory}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Base Price</p>
                      <p className="font-medium">${product.basePrice.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">MRP</p>
                      <p className="font-medium">${product.mrp.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Margin</p>
                      <p className="font-medium text-green-600">{product.marginInfo.grossMargin.toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Shelf Life</p>
                      <p className="font-medium">{product.shelfLife} days</p>
                    </div>
                  </div>

                  {product.promotionalInfo.isPromotional && (
                    <div className="bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-1">
                        <TagIcon className="h-4 w-4 text-orange-600" />
                        <span className="text-sm font-medium text-orange-800">Promotional Pricing</span>
                      </div>
                      <p className="text-sm text-orange-700">
                        ${product.promotionalInfo.promotionalPrice} 
                        ({format(new Date(product.promotionalInfo.promotionStartDate!), 'MMM dd')} - {format(new Date(product.promotionalInfo.promotionEndDate!), 'MMM dd')})
                      </p>
                    </div>
                  )}

                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span className="flex items-center">
                      <ScaleIcon className="h-3 w-3 mr-1" />
                      {product.weight}kg
                    </span>
                    <span className="flex items-center">
                      <CubeIcon className="h-3 w-3 mr-1" />
                      {product.volume}L
                    </span>
                    {product.isHazardous && (
                      <span className="flex items-center text-red-600">
                        <FireIcon className="h-3 w-3 mr-1" />
                        Hazardous
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    Updated: {format(new Date(product.updatedAt), 'MMM dd, yyyy')}
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setSelectedProduct(product)
                        setShowProductDetails(true)
                      }}
                      className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50">
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-green-600 rounded-lg hover:bg-green-50">
                      <QrCodeIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedTab === 'stock' && (
        <div className="space-y-6">
          {/* Stock Levels Table */}
          <div className="card">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Product Details
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Current Stock
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Stock Levels
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Turnover & Performance
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {inventoryData.stocks.map((stock) => {
                    const product = inventoryData.products.find(p => p.id === stock.productId)
                    return (
                      <tr key={stock.id} className={`hover:bg-gray-50 border-l-4 ${getStockStatusColor(stock)}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                              <CubeIcon className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <div className="text-sm font-bold text-gray-900">{product?.name}</div>
                              <div className="text-xs text-gray-500">{product?.code} • {product?.brand}</div>
                              <div className="text-xs text-gray-500">{product?.category}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{stock.locationName}</div>
                            <div className="text-xs text-gray-500 capitalize">{stock.locationType}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-lg font-bold text-gray-900">{stock.currentStock.toLocaleString()}</div>
                            <div className="text-xs text-gray-500">Available: {stock.availableStock.toLocaleString()}</div>
                            <div className="text-xs text-gray-500">Reserved: {stock.reservedStock.toLocaleString()}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="space-y-1">
                            <div className="text-xs text-gray-600">Min: {stock.minimumStock} | Max: {stock.maximumStock}</div>
                            <div className="text-xs text-gray-600">Reorder: {stock.reorderLevel}</div>
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  stock.currentStock <= stock.minimumStock ? 'bg-red-500' :
                                  stock.currentStock <= stock.reorderLevel ? 'bg-orange-500' :
                                  'bg-green-500'
                                }`}
                                style={{ 
                                  width: `${Math.min((stock.currentStock / stock.maximumStock) * 100, 100)}%` 
                                }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              Turnover: {stock.turnoverRate.toFixed(1)}x
                            </div>
                            <div className="text-xs text-gray-500">
                              Days of Stock: {stock.daysOfStock}
                            </div>
                            <div className="text-xs text-gray-500">
                              Value: ${stock.stockValue.toLocaleString()}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStockStatusBadge(stock)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <button className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50">
                              <EyeIcon className="h-4 w-4" />
                            </button>
                            <button className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50">
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button className="p-2 text-gray-400 hover:text-green-600 rounded-lg hover:bg-green-50">
                              <ArrowPathIcon className="h-4 w-4" />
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
        </div>
      )}

      {/* Comprehensive Product Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-5 mx-auto p-5 border w-11/12 max-w-6xl shadow-2xl rounded-xl bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Add New Product</h3>
                  <p className="text-gray-600">Complete product information for inventory management</p>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Basic Information Section */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <DocumentTextIcon className="h-5 w-5 mr-2 text-primary-600" />
                    Basic Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Product Name *
                      </label>
                      <input
                        {...register('name', { required: 'Product name is required' })}
                        type="text"
                        className="input-field"
                        placeholder="e.g., Coca-Cola Classic 500ml"
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Product Code *
                      </label>
                      <input
                        {...register('code', { required: 'Product code is required' })}
                        type="text"
                        className="input-field"
                        placeholder="e.g., CC500"
                      />
                      {errors.code && (
                        <p className="mt-1 text-sm text-red-600">{errors.code.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Barcode
                      </label>
                      <input
                        {...register('barcode')}
                        type="text"
                        className="input-field"
                        placeholder="e.g., 8901030895016"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Category *
                      </label>
                      <select
                        {...register('category', { required: 'Category is required' })}
                        className="input-field"
                      >
                        <option value="">Select Category</option>
                        <option value="Carbonated Soft Drinks">Carbonated Soft Drinks</option>
                        <option value="Energy Drinks">Energy Drinks</option>
                        <option value="Fruit Juices">Fruit Juices</option>
                        <option value="Water">Water</option>
                        <option value="Dairy Products">Dairy Products</option>
                        <option value="Snacks">Snacks</option>
                        <option value="Confectionery">Confectionery</option>
                      </select>
                      {errors.category && (
                        <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sub-Category
                      </label>
                      <select
                        {...register('subCategory')}
                        className="input-field"
                      >
                        <option value="">Select Sub-Category</option>
                        {watchCategory === 'Carbonated Soft Drinks' && (
                          <>
                            <option value="Cola">Cola</option>
                            <option value="Lemon-Lime">Lemon-Lime</option>
                            <option value="Orange">Orange</option>
                            <option value="Root Beer">Root Beer</option>
                          </>
                        )}
                        {watchCategory === 'Energy Drinks' && (
                          <>
                            <option value="Regular Energy">Regular Energy</option>
                            <option value="Sugar-Free Energy">Sugar-Free Energy</option>
                            <option value="Natural Energy">Natural Energy</option>
                          </>
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Brand *
                      </label>
                      <input
                        {...register('brand', { required: 'Brand is required' })}
                        type="text"
                        className="input-field"
                        placeholder="e.g., Coca-Cola"
                      />
                      {errors.brand && (
                        <p className="mt-1 text-sm text-red-600">{errors.brand.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Manufacturer
                      </label>
                      <input
                        {...register('manufacturer')}
                        type="text"
                        className="input-field"
                        placeholder="e.g., The Coca-Cola Company"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Country of Origin
                      </label>
                      <select
                        {...register('countryOfOrigin')}
                        className="input-field"
                      >
                        <option value="">Select Country</option>
                        <option value="USA">United States</option>
                        <option value="India">India</option>
                        <option value="Mexico">Mexico</option>
                        <option value="Canada">Canada</option>
                        <option value="UK">United Kingdom</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Unit of Measure *
                      </label>
                      <select
                        {...register('unitOfMeasure', { required: 'Unit of measure is required' })}
                        className="input-field"
                      >
                        <option value="">Select Unit</option>
                        <option value="Bottles">Bottles</option>
                        <option value="Cans">Cans</option>
                        <option value="Cases">Cases</option>
                        <option value="Liters">Liters</option>
                        <option value="Kilograms">Kilograms</option>
                        <option value="Pieces">Pieces</option>
                      </select>
                      {errors.unitOfMeasure && (
                        <p className="mt-1 text-sm text-red-600">{errors.unitOfMeasure.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product Description
                    </label>
                    <textarea
                      {...register('description')}
                      rows={3}
                      className="input-field"
                      placeholder="Detailed product description including features and benefits"
                    />
                  </div>
                </div>

                {/* Pricing & Financial Information */}
                <div className="bg-green-50 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <CurrencyDollarIcon className="h-5 w-5 mr-2 text-green-600" />
                    Pricing & Financial Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cost Price *
                      </label>
                      <input
                        {...register('costPrice', { 
                          required: 'Cost price is required',
                          min: { value: 0, message: 'Price must be positive' }
                        })}
                        type="number"
                        step="0.01"
                        className="input-field"
                        placeholder="0.00"
                      />
                      {errors.costPrice && (
                        <p className="mt-1 text-sm text-red-600">{errors.costPrice.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Base Price *
                      </label>
                      <input
                        {...register('basePrice', { 
                          required: 'Base price is required',
                          min: { value: 0, message: 'Price must be positive' }
                        })}
                        type="number"
                        step="0.01"
                        className="input-field"
                        placeholder="0.00"
                      />
                      {errors.basePrice && (
                        <p className="mt-1 text-sm text-red-600">{errors.basePrice.message}</p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        MRP (Maximum Retail Price)
                      </label>
                      <input
                        {...register('mrp')}
                        type="number"
                        step="0.01"
                        className="input-field"
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tax Rate (%)
                      </label>
                      <select
                        {...register('taxRate')}
                        className="input-field"
                      >
                        <option value="0">0% - Exempt</option>
                        <option value="5">5% - Reduced Rate</option>
                        <option value="12">12% - Standard Rate</option>
                        <option value="18">18% - Higher Rate</option>
                        <option value="28">28% - Luxury Rate</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Gross Margin (%)
                      </label>
                      <input
                        {...register('grossMargin')}
                        type="number"
                        step="0.1"
                        className="input-field"
                        placeholder="0.0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Distributor Margin (%)
                      </label>
                      <input
                        {...register('distributorMargin')}
                        type="number"
                        step="0.1"
                        className="input-field"
                        placeholder="0.0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Retailer Margin (%)
                      </label>
                      <input
                        {...register('retailerMargin')}
                        type="number"
                        step="0.1"
                        className="input-field"
                        placeholder="0.0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        HS Code
                      </label>
                      <input
                        {...register('hsCode')}
                        type="text"
                        className="input-field"
                        placeholder="e.g., 22021000"
                      />
                    </div>
                  </div>
                </div>

                {/* Physical Specifications */}
                <div className="bg-blue-50 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <ScaleIcon className="h-5 w-5 mr-2 text-blue-600" />
                    Physical Specifications
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Weight (kg)
                      </label>
                      <input
                        {...register('weight')}
                        type="number"
                        step="0.001"
                        className="input-field"
                        placeholder="0.000"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Volume (L)
                      </label>
                      <input
                        {...register('volume')}
                        type="number"
                        step="0.001"
                        className="input-field"
                        placeholder="0.000"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Length (cm)
                      </label>
                      <input
                        {...register('length')}
                        type="number"
                        step="0.1"
                        className="input-field"
                        placeholder="0.0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Width (cm)
                      </label>
                      <input
                        {...register('width')}
                        type="number"
                        step="0.1"
                        className="input-field"
                        placeholder="0.0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Height (cm)
                      </label>
                      <input
                        {...register('height')}
                        type="number"
                        step="0.1"
                        className="input-field"
                        placeholder="0.0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Packaging Type
                      </label>
                      <select
                        {...register('packagingType')}
                        className="input-field"
                      >
                        <option value="">Select Packaging</option>
                        <option value="Glass Bottle">Glass Bottle</option>
                        <option value="Plastic Bottle">Plastic Bottle</option>
                        <option value="Aluminum Can">Aluminum Can</option>
                        <option value="Tetra Pack">Tetra Pack</option>
                        <option value="Pouch">Pouch</option>
                        <option value="Box">Box</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Min Temperature (°C)
                      </label>
                      <input
                        {...register('tempMin')}
                        type="number"
                        className="input-field"
                        placeholder="e.g., 2"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Max Temperature (°C)
                      </label>
                      <input
                        {...register('tempMax')}
                        type="number"
                        className="input-field"
                        placeholder="e.g., 8"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Storage Conditions
                    </label>
                    <textarea
                      {...register('storageConditions')}
                      rows={2}
                      className="input-field"
                      placeholder="e.g., Store in cool, dry place away from direct sunlight"
                    />
                  </div>
                </div>

                {/* Supplier & Supply Chain */}
                <div className="bg-purple-50 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <TruckIcon className="h-5 w-5 mr-2 text-purple-600" />
                    Supplier & Supply Chain
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Supplier ID
                      </label>
                      <input
                        {...register('supplierId')}
                        type="text"
                        className="input-field"
                        placeholder="e.g., SUP001"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Supplier Name
                      </label>
                      <input
                        {...register('supplierName')}
                        type="text"
                        className="input-field"
                        placeholder="e.g., Coca-Cola Bottling Co."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Lead Time (Days)
                      </label>
                      <input
                        {...register('leadTime')}
                        type="number"
                        className="input-field"
                        placeholder="e.g., 7"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Minimum Order Quantity
                      </label>
                      <input
                        {...register('minimumOrderQuantity')}
                        type="number"
                        className="input-field"
                        placeholder="e.g., 100"
                      />
                    </div>
                  </div>
                </div>

                {/* Nutritional & Regulatory Information */}
                <div className="bg-orange-50 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <BeakerIcon className="h-5 w-5 mr-2 text-orange-600" />
                    Nutritional & Regulatory Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Calories (per serving)
                      </label>
                      <input
                        {...register('calories')}
                        type="number"
                        className="input-field"
                        placeholder="e.g., 140"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sugar (g)
                      </label>
                      <input
                        {...register('sugar')}
                        type="number"
                        className="input-field"
                        placeholder="e.g., 39"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sodium (mg)
                      </label>
                      <input
                        {...register('sodium')}
                        type="number"
                        className="input-field"
                        placeholder="e.g., 45"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Caffeine (mg)
                      </label>
                      <input
                        {...register('caffeine')}
                        type="number"
                        className="input-field"
                        placeholder="e.g., 34"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ingredients
                      </label>
                      <textarea
                        {...register('ingredients')}
                        rows={3}
                        className="input-field"
                        placeholder="List all ingredients separated by commas"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Allergens
                      </label>
                      <textarea
                        {...register('allergens')}
                        rows={3}
                        className="input-field"
                        placeholder="List allergens separated by commas (if any)"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Certifications
                    </label>
                    <input
                      {...register('certifications')}
                      type="text"
                      className="input-field"
                      placeholder="e.g., ISO 22000, HACCP, FDA Approved (separated by commas)"
                    />
                  </div>
                </div>

                {/* Tracking & Inventory Control */}
                <div className="bg-indigo-50 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <QrCodeIcon className="h-5 w-5 mr-2 text-indigo-600" />
                    Tracking & Inventory Control
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h5 className="text-sm font-medium text-gray-900 mb-3">Tracking Options</h5>
                        <div className="space-y-3">
                          <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-white transition-colors">
                            <input
                              {...register('trackBatches')}
                              type="checkbox"
                              className="mr-3 h-4 w-4 text-primary-600"
                            />
                            <div>
                              <span className="text-sm font-medium text-gray-900">Track Batches/Lots</span>
                              <p className="text-xs text-gray-500">Enable batch tracking for expiry management</p>
                            </div>
                          </label>
                          
                          <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-white transition-colors">
                            <input
                              {...register('trackSerialNumbers')}
                              type="checkbox"
                              className="mr-3 h-4 w-4 text-primary-600"
                            />
                            <div>
                              <span className="text-sm font-medium text-gray-900">Track Serial Numbers</span>
                              <p className="text-xs text-gray-500">Individual item tracking for warranty</p>
                            </div>
                          </label>

                          <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-white transition-colors">
                            <input
                              {...register('isHazardous')}
                              type="checkbox"
                              className="mr-3 h-4 w-4 text-red-600"
                            />
                            <div>
                              <span className="text-sm font-medium text-gray-900">Hazardous Material</span>
                              <p className="text-xs text-gray-500">Special handling required</p>
                            </div>
                          </label>
                        </div>
                      </div>

                      {watchIsHazardous && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Hazard Classification
                          </label>
                          <select
                            {...register('hazardClass')}
                            className="input-field"
                          >
                            <option value="">Select Classification</option>
                            <option value="Class 1">Class 1 - Explosives</option>
                            <option value="Class 2">Class 2 - Gases</option>
                            <option value="Class 3">Class 3 - Flammable Liquids</option>
                            <option value="Class 4">Class 4 - Flammable Solids</option>
                            <option value="Class 5">Class 5 - Oxidizing Substances</option>
                            <option value="Class 6">Class 6 - Toxic Substances</option>
                            <option value="Class 7">Class 7 - Radioactive Materials</option>
                            <option value="Class 8">Class 8 - Corrosive Substances</option>
                            <option value="Class 9">Class 9 - Miscellaneous</option>
                          </select>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h5 className="text-sm font-medium text-gray-900 mb-3">Shelf Life Management</h5>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Shelf Life (Days)
                            </label>
                            <input
                              {...register('shelfLife')}
                              type="number"
                              className="input-field"
                              placeholder="e.g., 365"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Minimum Shelf Life (Days)
                            </label>
                            <input
                              {...register('minimumShelfLife')}
                              type="number"
                              className="input-field"
                              placeholder="e.g., 90"
                            />
                          </div>
                        </div>
                      </div>

                      {(watchTrackBatches || watchTrackSerialNumbers) && (
                        <div className="bg-white rounded-lg p-4 border border-indigo-200">
                          <h5 className="text-sm font-medium text-gray-900 mb-3">Advanced Tracking Settings</h5>
                          {watchTrackBatches && (
                            <div className="space-y-2">
                              <label className="flex items-center">
                                <input type="checkbox" className="mr-2" />
                                <span className="text-sm text-gray-700">Auto-generate batch numbers</span>
                              </label>
                              <label className="flex items-center">
                                <input type="checkbox" className="mr-2" />
                                <span className="text-sm text-gray-700">Expiry alerts (30 days before)</span>
                              </label>
                              <label className="flex items-center">
                                <input type="checkbox" className="mr-2" />
                                <span className="text-sm text-gray-700">FIFO enforcement</span>
                              </label>
                            </div>
                          )}
                          {watchTrackSerialNumbers && (
                            <div className="space-y-2 mt-3">
                              <label className="flex items-center">
                                <input type="checkbox" className="mr-2" />
                                <span className="text-sm text-gray-700">Auto-generate serial numbers</span>
                              </label>
                              <label className="flex items-center">
                                <input type="checkbox" className="mr-2" />
                                <span className="text-sm text-gray-700">Warranty tracking</span>
                              </label>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Promotional Information */}
                <div className="bg-yellow-50 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <TagIcon className="h-5 w-5 mr-2 text-yellow-600" />
                    Promotional Information
                  </h4>
                  <div className="space-y-4">
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-white transition-colors">
                      <input
                        {...register('isPromotional')}
                        type="checkbox"
                        className="mr-3 h-4 w-4 text-yellow-600"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-900">Promotional Product</span>
                        <p className="text-xs text-gray-500">This product is currently under promotion</p>
                      </div>
                    </label>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Promotion Start Date
                        </label>
                        <input
                          {...register('promotionStartDate')}
                          type="date"
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Promotion End Date
                        </label>
                        <input
                          {...register('promotionEndDate')}
                          type="date"
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Promotional Price
                        </label>
                        <input
                          {...register('promotionalPrice')}
                          type="number"
                          step="0.01"
                          className="input-field"
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    * Required fields must be completed
                  </div>
                  <div className="flex items-center space-x-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateModal(false)
                        reset()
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
                      className="btn-primary px-6 py-3 shadow-lg"
                    >
                      Create Product
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Product Details Modal */}
      {showProductDetails && selectedProduct && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-5 mx-auto p-5 border w-11/12 max-w-4xl shadow-2xl rounded-xl bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{selectedProduct.name}</h3>
                  <p className="text-gray-600">{selectedProduct.code} • {selectedProduct.brand}</p>
                </div>
                <button
                  onClick={() => setShowProductDetails(false)}
                  className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Product Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Category:</span>
                        <span className="font-medium">{selectedProduct.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Sub-Category:</span>
                        <span className="font-medium">{selectedProduct.subCategory}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Manufacturer:</span>
                        <span className="font-medium">{selectedProduct.manufacturer}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Country of Origin:</span>
                        <span className="font-medium">{selectedProduct.countryOfOrigin}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Pricing Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Cost Price:</span>
                        <span className="font-medium">${selectedProduct.marginInfo.costPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Base Price:</span>
                        <span className="font-medium">${selectedProduct.basePrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">MRP:</span>
                        <span className="font-medium">${selectedProduct.mrp.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Gross Margin:</span>
                        <span className="font-medium text-green-600">{selectedProduct.marginInfo.grossMargin.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Physical Specifications</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Weight:</span>
                        <span className="font-medium">{selectedProduct.weight}kg</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Volume:</span>
                        <span className="font-medium">{selectedProduct.volume}L</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Dimensions:</span>
                        <span className="font-medium">
                          {selectedProduct.dimensions.length} × {selectedProduct.dimensions.width} × {selectedProduct.dimensions.height} cm
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Packaging:</span>
                        <span className="font-medium">{selectedProduct.packagingType}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Nutritional Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Calories:</span>
                        <span className="font-medium">{selectedProduct.nutritionalInfo.calories}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Sugar:</span>
                        <span className="font-medium">{selectedProduct.nutritionalInfo.sugar}g</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Sodium:</span>
                        <span className="font-medium">{selectedProduct.nutritionalInfo.sodium}mg</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Caffeine:</span>
                        <span className="font-medium">{selectedProduct.nutritionalInfo.caffeine}mg</span>
                      </div>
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

export default InventoryManagement