import {
  ArrowDownIcon,
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
  ArrowUpIcon,
  BellIcon,
  ChartBarIcon,
  ChartPieIcon,
  CheckCircleIcon,
  ClockIcon,
  CubeIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  FireIcon,
  FunnelIcon,
  GlobeAltIcon,
  LightBulbIcon,
  MapPinIcon,
  PlusIcon,
  ShoppingCartIcon,
  SparklesIcon,
  TruckIcon,
  UserGroupIcon,
  UsersIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Title,
  Tooltip,
} from 'chart.js'
import { format, startOfMonth, subDays } from 'date-fns'
import React, { useEffect, useState } from 'react'
import { Bar, Doughnut, Line, Radar } from 'react-chartjs-2'
import { useDispatch, useSelector } from 'react-redux'
import { mockDashboardMetrics } from '../../data/mockData'
import { fetchDashboardMetrics, setDateRange } from '../../store/slices/dashboardSlice'
import { AppDispatch, RootState } from '../../store/store'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler,
  RadialLinearScale
)

const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { metrics, loading, dateRange } = useSelector((state: RootState) => state.dashboard)
  const { user } = useSelector((state: RootState) => state.auth)
  const { unreadCount } = useSelector((state: RootState) => state.notifications)
  
  const [selectedPeriod, setSelectedPeriod] = useState('30d')
  const [selectedMetric, setSelectedMetric] = useState('revenue')
  const [showQuickActions, setShowQuickActions] = useState(false)
  const [showKPIDetails, setShowKPIDetails] = useState(false)
  const [selectedRegion, setSelectedRegion] = useState('all')

  // Use mock data for comprehensive dashboard
  const dashboardData = mockDashboardMetrics

  useEffect(() => {
    const endDate = new Date()
    const startDate = selectedPeriod === '7d' ? subDays(endDate, 7) :
                     selectedPeriod === '30d' ? subDays(endDate, 30) :
                     selectedPeriod === '90d' ? subDays(endDate, 90) :
                     startOfMonth(endDate)

    dispatch(setDateRange({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    }))

    dispatch(fetchDashboardMetrics({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      userId: user?.id,
      role: user?.role,
    }))
  }, [dispatch, selectedPeriod, user])

  // Helper function to generate enhanced sales trend data
  const generateSalesTrendData = (period: string) => {
    const data = []
    const today = new Date()
    const days = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 30
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      
      const baseValue = 50000 + Math.sin(i * 0.1) * 10000
      const randomVariation = (Math.random() - 0.5) * 15000
      
      data.push({
        date: date.toISOString(),
        sales: Math.max(0, baseValue + randomVariation),
        target: 55000 + Math.sin(i * 0.05) * 5000,
        forecast: baseValue * 1.15 + randomVariation * 0.5,
      })
    }
    
    return data
  }

  const statCards = [
    {
      name: 'Total Revenue',
      value: dashboardData.totalRevenue,
      change: dashboardData.revenueGrowth,
      icon: CurrencyDollarIcon,
      color: 'bg-gradient-to-r from-green-500 to-green-600',
      format: 'currency',
      subtitle: `Avg Order: $${dashboardData.avgOrderValue.toLocaleString()}`,
      target: 5000000,
      achievement: (dashboardData.totalRevenue / 5000000) * 100,
    },
    {
      name: 'Total Sales Volume',
      value: dashboardData.totalSales,
      change: dashboardData.salesGrowth,
      icon: ChartBarIcon,
      color: 'bg-gradient-to-r from-blue-500 to-blue-600',
      format: 'number',
      subtitle: `Conversion: ${dashboardData.conversionRate}%`,
      target: 3000000,
      achievement: (dashboardData.totalSales / 3000000) * 100,
    },
    {
      name: 'Active Orders',
      value: dashboardData.totalOrders,
      change: dashboardData.orderGrowth,
      icon: ShoppingCartIcon,
      color: 'bg-gradient-to-r from-purple-500 to-purple-600',
      format: 'number',
      subtitle: 'Processing: 45 orders',
      target: 1500,
      achievement: (dashboardData.totalOrders / 1500) * 100,
    },
    {
      name: 'Customer Base',
      value: dashboardData.totalCustomers,
      change: dashboardData.customerGrowth,
      icon: UserGroupIcon,
      color: 'bg-gradient-to-r from-orange-500 to-orange-600',
      format: 'number',
      subtitle: `Retention: ${dashboardData.customerRetention}%`,
      target: 400,
      achievement: (dashboardData.totalCustomers / 400) * 100,
    },
  ]

  const kpiCards = [
    { name: 'Sales Velocity', value: dashboardData.kpis.salesVelocity, unit: 'units/day', trend: 'up', target: 1000, icon: ArrowTrendingUpIcon },
    { name: 'Inventory Turnover', value: dashboardData.kpis.inventoryTurnover, unit: 'times/year', trend: 'up', target: 15, icon: CubeIcon },
    { name: 'Customer Acquisition Cost', value: dashboardData.kpis.customerAcquisitionCost, unit: '$', trend: 'down', target: 100, icon: UsersIcon },
    { name: 'Customer Lifetime Value', value: dashboardData.kpis.customerLifetimeValue, unit: '$', trend: 'up', target: 10000, icon: CurrencyDollarIcon },
    { name: 'Market Share', value: dashboardData.kpis.marketShare, unit: '%', trend: 'up', target: 50, icon: ChartPieIcon },
    { name: 'Route Efficiency', value: dashboardData.kpis.routeEfficiency, unit: '%', trend: 'up', target: 90, icon: TruckIcon },
  ]

  const salesTrendData = {
    labels: generateSalesTrendData(selectedPeriod)?.map(item => format(new Date(item.date), 'MMM dd')) || [],
    datasets: [
      {
        label: 'Actual Sales',
        data: generateSalesTrendData(selectedPeriod)?.map(item => item.sales) || [],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: 'rgb(59, 130, 246)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
      },
      {
        label: 'Target',
        data: generateSalesTrendData(selectedPeriod)?.map(item => item.target) || [],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        borderDash: [5, 5],
        pointBackgroundColor: 'rgb(239, 68, 68)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 3,
      },
      {
        label: 'AI Forecast',
        data: generateSalesTrendData(selectedPeriod)?.map(item => item.forecast || item.sales * 1.1) || [],
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
        tension: 0.4,
        borderDash: [2, 2],
        pointBackgroundColor: 'rgb(16, 185, 129)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 3,
      },
    ],
  }

  const salesByRegionData = {
    labels: dashboardData.salesByRegion?.map(item => item.region) || [],
    datasets: [
      {
        label: 'Actual Sales',
        data: dashboardData.salesByRegion?.map(item => item.sales) || [],
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
      {
        label: 'Target',
        data: dashboardData.salesByRegion?.map(item => item.target) || [],
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 1,
      },
    ],
  }

  const topProductsData = {
    labels: dashboardData.topProducts?.map(item => item.name.split(' ').slice(0, 2).join(' ')) || [],
    datasets: [
      {
        data: dashboardData.topProducts?.map(item => item.revenue) || [],
        backgroundColor: [
          '#3B82F6',
          '#10B981',
          '#F59E0B',
          '#EF4444',
          '#8B5CF6',
        ],
        borderWidth: 3,
        borderColor: '#ffffff',
        hoverBorderWidth: 4,
      },
    ],
  }

  const performanceRadarData = {
    labels: ['Sales', 'Customer Satisfaction', 'Market Share', 'Efficiency', 'Growth', 'Profitability'],
    datasets: [
      {
        label: 'Current Performance',
        data: [85, 92, 78, 88, 75, 82],
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: 'rgba(59, 130, 246, 1)',
        pointBackgroundColor: 'rgba(59, 130, 246, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(59, 130, 246, 1)',
      },
      {
        label: 'Target',
        data: [90, 95, 85, 90, 80, 85],
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        borderColor: 'rgba(239, 68, 68, 1)',
        pointBackgroundColor: 'rgba(239, 68, 68, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(239, 68, 68, 1)',
      },
    ],
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'inventory':
        return <CubeIcon className="h-5 w-5 text-orange-500" />
      case 'payment':
        return <CurrencyDollarIcon className="h-5 w-5 text-red-500" />
      case 'route':
        return <MapPinIcon className="h-5 w-5 text-blue-500" />
      case 'promotion':
        return <FireIcon className="h-5 w-5 text-purple-500" />
      case 'cooler':
        return <CubeIcon className="h-5 w-5 text-cyan-500" />
      default:
        return <BellIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-l-red-500 bg-red-50 border-red-200'
      case 'high':
        return 'border-l-orange-500 bg-orange-50 border-orange-200'
      case 'warning':
        return 'border-l-yellow-500 bg-yellow-50 border-yellow-200'
      case 'medium':
        return 'border-l-blue-500 bg-blue-50 border-blue-200'
      default:
        return 'border-l-gray-500 bg-gray-50 border-gray-200'
    }
  }

  const quickActions = [
    { name: 'Create Order', icon: ShoppingCartIcon, color: 'bg-gradient-to-r from-blue-500 to-blue-600', href: '/orders', description: 'New customer order' },
    { name: 'Add Customer', icon: UserGroupIcon, color: 'bg-gradient-to-r from-green-500 to-green-600', href: '/customers', description: 'Register new customer' },
    { name: 'Record Payment', icon: CurrencyDollarIcon, color: 'bg-gradient-to-r from-purple-500 to-purple-600', href: '/payments', description: 'Payment collection' },
    { name: 'Start Visit', icon: MapPinIcon, color: 'bg-gradient-to-r from-orange-500 to-orange-600', href: '/visits', description: 'Begin customer visit' },
    { name: 'Generate Report', icon: DocumentTextIcon, color: 'bg-gradient-to-r from-indigo-500 to-indigo-600', href: '/reports', description: 'Business reports' },
    { name: 'View Analytics', icon: ChartBarIcon, color: 'bg-gradient-to-r from-pink-500 to-pink-600', href: '/analytics', description: 'Advanced analytics' },
    { name: 'Manage Inventory', icon: CubeIcon, color: 'bg-gradient-to-r from-teal-500 to-teal-600', href: '/inventory', description: 'Stock management' },
    { name: 'Route Planning', icon: TruckIcon, color: 'bg-gradient-to-r from-cyan-500 to-cyan-600', href: '/routes', description: 'Optimize routes' },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Enhanced Header with Real-time Info */}
      <div className="relative">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}, {user?.firstName}!
            </h1>
            <p className="text-gray-600 mt-2 text-lg">
              SGO-MatriX Sales Force Automation • {format(new Date(), 'EEEE, MMMM do, yyyy')}
            </p>
            <div className="flex items-center space-x-6 mt-3">
              {unreadCount > 0 && (
                <div className="flex items-center text-sm text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                  <BellIcon className="h-4 w-4 mr-1" />
                  {unreadCount} unread notifications
                </div>
              )}
              <div className="flex items-center text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
                <CheckCircleIcon className="h-4 w-4 mr-1" />
                System Status: Operational
              </div>
              <div className="flex items-center text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                <ClockIcon className="h-4 w-4 mr-1" />
                Last Sync: {format(new Date(), 'HH:mm:ss')}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Period Selector */}
            <div className="flex items-center space-x-2 bg-white rounded-xl border border-gray-200 p-1 shadow-sm">
              {[
                { key: '7d', label: '7D' },
                { key: '30d', label: '30D' },
                { key: '90d', label: '90D' },
                { key: 'month', label: 'Month' },
              ].map((period) => (
                <button
                  key={period.key}
                  onClick={() => setSelectedPeriod(period.key)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                    selectedPeriod === period.key
                      ? 'bg-primary-100 text-primary-700 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {period.label}
                </button>
              ))}
            </div>
            
            {/* Quick Actions */}
            <div className="relative">
              <button
                onClick={() => setShowQuickActions(!showQuickActions)}
                className="btn-primary flex items-center shadow-lg hover:shadow-xl transition-shadow"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Quick Actions
              </button>
              
              {showQuickActions && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
                      <button
                        onClick={() => setShowQuickActions(false)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <XMarkIcon className="h-5 w-5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {quickActions.map((action) => (
                        <button
                          key={action.name}
                          className="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors group"
                        >
                          <div className={`p-3 rounded-lg ${action.color} mb-3 group-hover:scale-110 transition-transform`}>
                            <action.icon className="h-5 w-5 text-white" />
                          </div>
                          <span className="text-sm font-medium text-gray-900">{action.name}</span>
                          <span className="text-xs text-gray-500 mt-1">{action.description}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Stats Cards with Progress Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div key={stat.name} className="relative overflow-hidden rounded-xl bg-white shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`p-4 rounded-xl ${stat.color} shadow-lg group-hover:scale-110 transition-transform`}>
                    <stat.icon className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stat.format === 'currency' 
                        ? `$${(stat.value / 1000000).toFixed(1)}M`
                        : stat.value.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center mb-2">
                    {stat.change >= 0 ? (
                      <ArrowTrendingUpIcon className="h-5 w-5 text-green-500 mr-1" />
                    ) : (
                      <ArrowTrendingDownIcon className="h-5 w-5 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm font-bold ${
                      stat.change >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {stat.change >= 0 ? '+' : ''}{stat.change}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">vs last period</p>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                  <span>Target Achievement</span>
                  <span>{stat.achievement.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      stat.achievement >= 100 ? 'bg-green-500' : 
                      stat.achievement >= 80 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(stat.achievement, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
            
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-gray-50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
        ))}
      </div>

      {/* Advanced KPI Dashboard */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Key Performance Indicators</h3>
          <button
            onClick={() => setShowKPIDetails(!showKPIDetails)}
            className="btn-secondary flex items-center"
          >
            <ChartBarIcon className="h-4 w-4 mr-2" />
            {showKPIDetails ? 'Hide Details' : 'Show Details'}
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {kpiCards.map((kpi) => (
            <div key={kpi.name} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <kpi.icon className="h-5 w-5 text-primary-600" />
                </div>
                {kpi.trend === 'up' ? (
                  <ArrowUpIcon className="h-4 w-4 text-green-500" />
                ) : kpi.trend === 'down' ? (
                  <ArrowDownIcon className="h-4 w-4 text-red-500" />
                ) : (
                  <div className="h-4 w-4 bg-gray-400 rounded-full"></div>
                )}
              </div>
              <p className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">{kpi.name}</p>
              <p className="text-2xl font-bold text-gray-900">
                {kpi.unit === '$' ? '$' : ''}{kpi.value.toLocaleString()}{kpi.unit !== '$' ? kpi.unit : ''}
              </p>
              <div className="mt-2">
                <div className="w-full bg-gray-200 rounded-full h-1">
                  <div
                    className={`h-1 rounded-full ${
                      (kpi.value / kpi.target) >= 1 ? 'bg-green-500' : 
                      (kpi.value / kpi.target) >= 0.8 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min((kpi.value / kpi.target) * 100, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">Target: {kpi.target}{kpi.unit !== '$' ? kpi.unit : ''}</p>
              </div>
            </div>
          ))}
        </div>

        {showKPIDetails && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Performance Radar</h4>
              <div className="h-64">
                <Radar
                  data={performanceRadarData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'top' as const,
                      },
                    },
                    scales: {
                      r: {
                        beginAtZero: true,
                        max: 100,
                      },
                    },
                  }}
                />
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">KPI Trends</h4>
              <div className="space-y-4">
                {kpiCards.slice(0, 4).map((kpi) => (
                  <div key={kpi.name} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <kpi.icon className="h-5 w-5 text-gray-600" />
                      <span className="text-sm font-medium text-gray-900">{kpi.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            (kpi.value / kpi.target) >= 1 ? 'bg-green-500' : 
                            (kpi.value / kpi.target) >= 0.8 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min((kpi.value / kpi.target) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-900 w-12 text-right">
                        {((kpi.value / kpi.target) * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Sales Trend with AI Forecast */}
        <div className="xl:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Sales Performance & AI Forecast</h3>
              <p className="text-sm text-gray-600">Real-time sales tracking with predictive analytics</p>
            </div>
            <div className="flex items-center space-x-3">
              <select
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white"
              >
                <option value="revenue">Revenue</option>
                <option value="volume">Volume</option>
                <option value="orders">Orders</option>
                <option value="customers">Customers</option>
              </select>
              <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50">
                <SparklesIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="h-80">
            <Line
              data={salesTrendData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                    labels: {
                      usePointStyle: true,
                      padding: 20,
                    },
                  },
                  tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: 'white',
                    bodyColor: 'white',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 1,
                  },
                },
                scales: {
                  x: {
                    display: true,
                    title: {
                      display: true,
                      text: 'Date',
                      font: { weight: 'bold' },
                    },
                    grid: {
                      display: false,
                    },
                  },
                  y: {
                    display: true,
                    title: {
                      display: true,
                      text: 'Sales ($)',
                      font: { weight: 'bold' },
                    },
                    beginAtZero: true,
                    grid: {
                      color: 'rgba(0, 0, 0, 0.05)',
                    },
                  },
                },
                interaction: {
                  mode: 'nearest',
                  axis: 'x',
                  intersect: false,
                },
                elements: {
                  point: {
                    hoverRadius: 8,
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Top Products Performance */}
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Top Performing Products</h3>
          <div className="space-y-4">
            {dashboardData.topProducts.map((product, index) => (
              <div key={product.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg ${
                    index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' :
                    index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                    index === 2 ? 'bg-gradient-to-r from-orange-400 to-orange-500' :
                    'bg-gradient-to-r from-blue-400 to-blue-500'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{product.name.split(' ').slice(0, 2).join(' ')}</p>
                    <p className="text-xs text-gray-500">{product.sales.toLocaleString()} units sold</p>
                    <p className="text-xs text-gray-500">Margin: {product.margin}%</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">${(product.revenue / 1000).toFixed(0)}K</p>
                  <div className="flex items-center justify-end">
                    {product.growth >= 0 ? (
                      <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowDownIcon className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm font-medium ${product.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {product.growth >= 0 ? '+' : ''}{product.growth}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-4 border-t border-gray-200">
            <button className="w-full text-center text-sm text-primary-600 hover:text-primary-500 font-medium">
              View All Products →
            </button>
          </div>
        </div>
      </div>

      {/* Regional Performance & Real-time Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Enhanced Regional Performance */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Regional Performance Matrix</h3>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="all">All Regions</option>
              <option value="north">North Zone</option>
              <option value="south">South Zone</option>
              <option value="east">East Zone</option>
              <option value="west">West Zone</option>
            </select>
          </div>
          
          <div className="space-y-6">
            {dashboardData.salesByRegion.map((region) => (
              <div key={region.region} className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <GlobeAltIcon className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <span className="text-lg font-bold text-gray-900">{region.region}</span>
                      <p className="text-sm text-gray-600">{region.customers} customers</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-bold text-gray-900">${(region.sales / 1000).toFixed(0)}K</span>
                      <span className={`text-sm px-3 py-1 rounded-full font-medium ${
                        region.achievement >= 100 ? 'bg-green-100 text-green-800' : 
                        region.achievement >= 90 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {region.achievement.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="mb-3">
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all duration-500 ${
                        region.achievement >= 100 ? 'bg-gradient-to-r from-green-400 to-green-500' : 
                        region.achievement >= 90 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' : 
                        'bg-gradient-to-r from-red-400 to-red-500'
                      }`}
                      style={{ width: `${Math.min(region.achievement, 100)}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Target: ${(region.target / 1000).toFixed(0)}K</span>
                  <span className="flex items-center text-gray-600">
                    Growth: 
                    {region.growth >= 0 ? (
                      <ArrowUpIcon className="h-3 w-3 text-green-500 ml-1 mr-1" />
                    ) : (
                      <ArrowDownIcon className="h-3 w-3 text-red-500 ml-1 mr-1" />
                    )}
                    <span className={region.growth >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {region.growth >= 0 ? '+' : ''}{region.growth}%
                    </span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Enhanced Real-time Alerts & Intelligence */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Smart Alerts & Intelligence</h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">Auto-refresh</span>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            </div>
          </div>
          
          <div className="space-y-4">
            {dashboardData.alerts.map((alert) => (
              <div key={alert.id} className={`border-l-4 p-4 rounded-r-xl ${getAlertSeverityColor(alert.severity)} hover:shadow-md transition-shadow`}>
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 mt-1">
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold text-gray-900">{alert.message}</p>
                      {alert.actionRequired && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <ExclamationTriangleIcon className="h-3 w-3 mr-1" />
                          Action Required
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-600">{alert.time}</p>
                      <div className="flex items-center space-x-2">
                        {alert.actionRequired && (
                          <button className="text-xs bg-primary-600 text-white px-3 py-1 rounded-full hover:bg-primary-700 transition-colors">
                            Take Action
                          </button>
                        )}
                        <button className="text-gray-400 hover:text-gray-600">
                          <XMarkIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <button className="text-sm text-primary-600 hover:text-primary-500 font-medium">
                View All Alerts ({dashboardData.alerts.length + 12} total)
              </button>
              <button className="text-sm text-gray-500 hover:text-gray-700">
                Configure Alerts
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Regional Sales Chart */}
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Regional Sales vs Target</h3>
          <div className="h-80">
            <Bar
              data={salesByRegionData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                    labels: {
                      usePointStyle: true,
                      padding: 20,
                    },
                  },
                  tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: 'white',
                    bodyColor: 'white',
                  },
                },
                scales: {
                  x: {
                    grid: {
                      display: false,
                    },
                  },
                  y: {
                    beginAtZero: true,
                    grid: {
                      color: 'rgba(0, 0, 0, 0.05)',
                    },
                    ticks: {
                      callback: function(value) {
                        return '$' + (Number(value) / 1000).toFixed(0) + 'K'
                      }
                    }
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Product Performance Breakdown */}
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Product Revenue Distribution</h3>
          <div className="h-80">
            <Doughnut
              data={topProductsData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom' as const,
                    labels: {
                      usePointStyle: true,
                      padding: 15,
                      generateLabels: function(chart) {
                        const data = chart.data as any
                        if (data.labels && data.datasets.length) {
                          return data.labels.map((label :any, i:any) => {
                            const value = data.datasets[0].data[i] as number
                            return {
                              text: `${label}: $${(value / 1000).toFixed(0)}K`,
                              fillStyle: data?.datasets[0].backgroundColor?.[i],
                              strokeStyle: data?.datasets[0].backgroundColor?.[i],
                              pointStyle: 'circle',
                            }
                          })
                        }
                        return []
                      }
                    },
                  },
                  tooltip: {
                    callbacks: {
                      label: function(context) {
                        const value = context.parsed
                        const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0)
                        const percentage = ((value / total) * 100).toFixed(1)
                        return `${context.label}: $${(value / 1000).toFixed(0)}K (${percentage}%)`
                      }
                    }
                  },
                },
                cutout: '60%',
              }}
            />
          </div>
        </div>
      </div>

      {/* Recent Orders with Enhanced Details */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Recent Orders & Transactions</h3>
            <p className="text-sm text-gray-600">Latest customer orders with real-time status updates</p>
          </div>
          <div className="flex items-center space-x-3">
            <button className="btn-secondary text-sm">
              <FunnelIcon className="h-4 w-4 mr-2" />
              Filter
            </button>
            <button className="text-sm text-primary-600 hover:text-primary-500 font-medium">
              View All Orders →
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Order Details
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Customer Info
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
                { id: '1', orderNumber: 'ORD-2024-001247', customerName: 'Metro Supermarket Chain', customerType: 'Platinum', amount: 15750, status: 'delivered', date: new Date().toISOString(), priority: 'high', items: 5, margin: 28.5 },
                { id: '2', orderNumber: 'ORD-2024-001246', customerName: 'QuickMart Express', customerType: 'Gold', amount: 8900, status: 'confirmed', date: subDays(new Date(), 1).toISOString(), priority: 'medium', items: 3, margin: 25.2 },
                { id: '3', orderNumber: 'ORD-2024-001245', customerName: 'City Wholesale Hub', customerType: 'Silver', amount: 32400, status: 'processing', date: subDays(new Date(), 1).toISOString(), priority: 'urgent', items: 8, margin: 31.8 },
                { id: '4', orderNumber: 'ORD-2024-001244', customerName: 'Downtown Retail Chain', customerType: 'Platinum', amount: 67800, status: 'shipped', date: subDays(new Date(), 2).toISOString(), priority: 'high', items: 12, margin: 29.7 },
                { id: '5', orderNumber: 'ORD-2024-001243', customerName: 'Corner Store Plus', customerType: 'Gold', amount: 4250, status: 'pending', date: subDays(new Date(), 2).toISOString(), priority: 'low', items: 2, margin: 22.1 },
              ].map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-bold text-gray-900">{order.orderNumber}</div>
                      <div className="text-xs text-gray-500">{order.items} items • Margin: {order.margin}%</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        order.customerType === 'Platinum' ? 'bg-purple-100 text-purple-800' :
                        order.customerType === 'Gold' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.customerType}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-bold text-gray-900">${order.amount.toLocaleString()}</div>
                      <div className="text-xs text-gray-500">Net 30 • Credit</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'confirmed' ? 'bg-purple-100 text-purple-800' :
                        order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status === 'delivered' && <CheckCircleIcon className="h-3 w-3 mr-1" />}
                        {order.status === 'processing' && <ClockIcon className="h-3 w-3 mr-1" />}
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        order.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                        order.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                        order.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {order.priority.toUpperCase()}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>
                      <div>{format(new Date(order.date), 'MMM dd, yyyy')}</div>
                      <div className="text-xs">{format(new Date(order.date), 'HH:mm')}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button className="text-primary-600 hover:text-primary-900 p-1 rounded">
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-900 p-1 rounded">
                        <DocumentTextIcon className="h-4 w-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900 p-1 rounded">
                        <CheckCircleIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Business Intelligence Insights */}
      <div className="card bg-gradient-to-r from-primary-50 to-primary-100 border border-primary-200">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-primary-600 rounded-xl">
            <LightBulbIcon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">AI-Powered Business Insights</h3>
            <p className="text-sm text-gray-600">Machine learning recommendations for business optimization</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center space-x-2 mb-3">
              <ArrowTrendingUpIcon className="h-5 w-5 text-green-500" />
              <h4 className="font-semibold text-gray-900">Growth Opportunity</h4>
            </div>
            <p className="text-sm text-gray-700 mb-2">
              East Zone shows 23% higher conversion rates. Consider reallocating resources.
            </p>
            <button className="text-xs bg-green-100 text-green-800 px-3 py-1 rounded-full">
              View Strategy
            </button>
          </div>
          
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center space-x-2 mb-3">
              <ExclamationTriangleIcon className="h-5 w-5 text-orange-500" />
              <h4 className="font-semibold text-gray-900">Risk Alert</h4>
            </div>
            <p className="text-sm text-gray-700 mb-2">
              3 high-value customers haven't ordered in 14+ days. Immediate attention required.
            </p>
            <button className="text-xs bg-orange-100 text-orange-800 px-3 py-1 rounded-full">
              Take Action
            </button>
          </div>
          
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center space-x-2 mb-3">
              <SparklesIcon className="h-5 w-5 text-purple-500" />
              <h4 className="font-semibold text-gray-900">Optimization</h4>
            </div>
            <p className="text-sm text-gray-700 mb-2">
              Route optimization can save 18% delivery time and reduce costs by $2,400/month.
            </p>
            <button className="text-xs bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
              Optimize Now
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard