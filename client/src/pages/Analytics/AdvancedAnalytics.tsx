import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  fetchAnalyticsMetrics,
  fetchCustomReports,
  fetchPredictiveAnalytics,
  fetchBusinessIntelligence,
  createCustomReport,
  runCustomReport,
  generatePrediction,
  generateInsights,
} from '../../store/slices/analyticsSlice'
import {
  ChartBarIcon,
  DocumentChartBarIcon,
  LightBulbIcon,
  CpuChipIcon,
  PlusIcon,
  PlayIcon,
  ArrowDownTrayIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import { Line, Bar, Doughnut, Scatter } from 'react-chartjs-2'
import { format } from 'date-fns'

const AdvancedAnalytics: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const {
    metrics,
    customReports,
    predictiveAnalytics,
    businessIntelligence,
    reportData,
    loading,
    dateRange,
  } = useSelector((state: RootState) => state.analytics)
  const { user } = useSelector((state: RootState) => state.auth)
  
  const [selectedTab, setSelectedTab] = useState<'metrics' | 'reports' | 'predictive' | 'insights'>('metrics')
  const [showCreateReportModal, setShowCreateReportModal] = useState(false)
  const [reportBuilder, setReportBuilder] = useState({
    name: '',
    description: '',
    reportType: 'chart',
    dataSource: 'sales',
    chartType: 'line',
    columns: [],
  })

  useEffect(() => {
    dispatch(fetchAnalyticsMetrics())
    dispatch(fetchCustomReports())
    dispatch(fetchPredictiveAnalytics())
    dispatch(fetchBusinessIntelligence())
  }, [dispatch])

  const handleCreateReport = () => {
    const reportData = {
      ...reportBuilder,
      createdBy: user?.id || '',
      filters: {},
      columns: [
        { field: 'date', label: 'Date', type: 'date' as const },
        { field: 'value', label: 'Value', type: 'number' as const, aggregation: 'sum' as const },
      ],
      chartConfig: {
        type: reportBuilder.chartType as any,
        xAxis: 'date',
        yAxis: 'value',
      },
    }

    dispatch(createCustomReport(reportData))
    setShowCreateReportModal(false)
    setReportBuilder({
      name: '',
      description: '',
      reportType: 'chart',
      dataSource: 'sales',
      chartType: 'line',
      columns: [],
    })
  }

  const handleRunReport = (reportId: string) => {
    dispatch(runCustomReport({ reportId, dateRange }))
  }

  const handleGeneratePrediction = (type: any) => {
    dispatch(generatePrediction({
      type,
      period: 30,
      filters: {},
    }))
  }

  const handleGenerateInsights = () => {
    dispatch(generateInsights({
      dataSource: 'sales',
      analysisType: 'performance',
      filters: {},
    }))
  }

  const getMetricTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <span className="text-green-500">↗</span>
      case 'down':
        return <span className="text-red-500">↘</span>
      default:
        return <span className="text-gray-500">→</span>
    }
  }

  const getImpactBadge = (impact: string) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800',
    }
    return colors[impact as keyof typeof colors] || colors.medium
  }

  const metricsChartData = {
    labels: metrics.map(m => m.name),
    datasets: [
      {
        label: 'Current Value',
        data: metrics.map(m => m.value),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
      },
      {
        label: 'Previous Value',
        data: metrics.map(m => m.previousValue),
        backgroundColor: 'rgba(156, 163, 175, 0.8)',
      },
    ],
  }

  const predictionChartData = predictiveAnalytics.length > 0 ? {
    labels: predictiveAnalytics[0].predictions.map(p => p.period),
    datasets: [
      {
        label: 'Predicted Value',
        data: predictiveAnalytics[0].predictions.map(p => p.predictedValue),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Confidence Range',
        data: predictiveAnalytics[0].predictions.map(p => p.confidence),
        borderColor: 'rgb(156, 163, 175)',
        backgroundColor: 'rgba(156, 163, 175, 0.1)',
        tension: 0.4,
        borderDash: [5, 5],
      },
    ],
  } : { labels: [], datasets: [] }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Advanced Analytics & Business Intelligence</h1>
          <p className="text-gray-600">Comprehensive analytics, custom reports, and AI-powered insights</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={handleGenerateInsights}
            className="btn-secondary flex items-center"
          >
            <SparklesIcon className="h-4 w-4 mr-2" />
            Generate Insights
          </button>
          <button
            onClick={() => setShowCreateReportModal(true)}
            className="btn-primary flex items-center"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Create Report
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'metrics', label: 'Key Metrics', icon: ChartBarIcon, count: metrics.length },
            { key: 'reports', label: 'Custom Reports', icon: DocumentChartBarIcon, count: customReports.length },
            { key: 'predictive', label: 'Predictive Analytics', icon: CpuChipIcon, count: predictiveAnalytics.length },
            { key: 'insights', label: 'Business Intelligence', icon: LightBulbIcon, count: businessIntelligence.length },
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

      {/* Key Metrics Tab */}
      {selectedTab === 'metrics' && (
        <div className="space-y-6">
          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric) => (
              <div key={metric.id} className="card">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600">{metric.name}</h3>
                  {getMetricTrendIcon(metric.trend)}
                </div>
                <div className="flex items-baseline space-x-2">
                  <p className="text-2xl font-bold text-gray-900">
                    {metric.category === 'financial' ? '$' : ''}{metric.value.toLocaleString()}
                  </p>
                  <p className={`text-sm ${
                    metric.changePercentage >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {metric.changePercentage >= 0 ? '+' : ''}{metric.changePercentage.toFixed(1)}%
                  </p>
                </div>
                <p className="text-xs text-gray-500 mt-1">{metric.period}</p>
              </div>
            ))}
          </div>

          {/* Metrics Chart */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Metrics Comparison</h3>
            <div className="h-64">
              <Bar
                data={metricsChartData}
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
      )}

      {/* Custom Reports Tab */}
      {selectedTab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {customReports.map((report) => (
              <div key={report.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{report.name}</h3>
                    <p className="text-sm text-gray-500">{report.description}</p>
                  </div>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    report.reportType === 'chart' ? 'bg-blue-100 text-blue-800' :
                    report.reportType === 'table' ? 'bg-green-100 text-green-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {report.reportType.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Data Source:</span>
                    <span className="font-medium capitalize">{report.dataSource}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Created By:</span>
                    <span className="font-medium">{report.createdBy}</span>
                  </div>
                  {report.lastRun && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Last Run:</span>
                      <span className="font-medium">{format(new Date(report.lastRun), 'MMM dd, HH:mm')}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    {format(new Date(report.createdAt), 'MMM dd, yyyy')}
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleRunReport(report.id)}
                      className="btn-secondary text-xs px-3 py-1 flex items-center"
                    >
                      <PlayIcon className="h-3 w-3 mr-1" />
                      Run
                    </button>
                    <button className="btn-secondary text-xs px-3 py-1 flex items-center">
                      <ArrowDownTrayIcon className="h-3 w-3 mr-1" />
                      Export
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Predictive Analytics Tab */}
      {selectedTab === 'predictive' && (
        <div className="space-y-6">
          {/* Prediction Controls */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate Predictions</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <button
                onClick={() => handleGeneratePrediction('sales_forecast')}
                className="btn-secondary flex flex-col items-center p-4"
              >
                <ChartBarIcon className="h-8 w-8 text-blue-500 mb-2" />
                <span className="text-sm font-medium">Sales Forecast</span>
              </button>
              <button
                onClick={() => handleGeneratePrediction('demand_forecast')}
                className="btn-secondary flex flex-col items-center p-4"
              >
                <CpuChipIcon className="h-8 w-8 text-green-500 mb-2" />
                <span className="text-sm font-medium">Demand Forecast</span>
              </button>
              <button
                onClick={() => handleGeneratePrediction('churn_prediction')}
                className="btn-secondary flex flex-col items-center p-4"
              >
                <LightBulbIcon className="h-8 w-8 text-orange-500 mb-2" />
                <span className="text-sm font-medium">Churn Prediction</span>
              </button>
              <button
                onClick={() => handleGeneratePrediction('inventory_optimization')}
                className="btn-secondary flex flex-col items-center p-4"
              >
                <DocumentChartBarIcon className="h-8 w-8 text-purple-500 mb-2" />
                <span className="text-sm font-medium">Inventory Optimization</span>
              </button>
            </div>
          </div>

          {/* Prediction Results */}
          {predictiveAnalytics.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Prediction Chart</h3>
                <div className="h-64">
                  <Line
                    data={predictionChartData}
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

              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Prediction Details</h3>
                <div className="space-y-4">
                  {predictiveAnalytics.map((prediction) => (
                    <div key={prediction.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900 capitalize">
                          {prediction.type.replace('_', ' ')}
                        </h4>
                        <span className="text-sm text-gray-500">
                          Accuracy: {(prediction.accuracy * 100).toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">Model: {prediction.model}</p>
                      <p className="text-xs text-gray-500">
                        Last Updated: {format(new Date(prediction.lastUpdated), 'MMM dd, yyyy HH:mm')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Business Intelligence Tab */}
      {selectedTab === 'insights' && (
        <div className="space-y-6">
          {businessIntelligence.map((insight) => (
            <div key={insight.id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{insight.title}</h3>
                  <p className="text-sm text-gray-600">{insight.description}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getImpactBadge(insight.impact)}`}>
                    {insight.impact.toUpperCase()} IMPACT
                  </span>
                  <span className="text-sm text-gray-500">
                    {(insight.confidence * 100).toFixed(0)}% confidence
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Key Insights</h4>
                  <ul className="space-y-1">
                    {insight.insights.map((item, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-start">
                        <span className="text-primary-500 mr-2">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Recommendations</h4>
                  <ul className="space-y-1">
                    {insight.recommendations.map((item, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-start">
                        <span className="text-green-500 mr-2">→</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Generated: {format(new Date(insight.generatedAt), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Report Modal */}
      {showCreateReportModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Create Custom Report</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Report Name</label>
                  <input
                    type="text"
                    value={reportBuilder.name}
                    onChange={(e) => setReportBuilder({ ...reportBuilder, name: e.target.value })}
                    className="input-field"
                    placeholder="Enter report name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={reportBuilder.description}
                    onChange={(e) => setReportBuilder({ ...reportBuilder, description: e.target.value })}
                    rows={3}
                    className="input-field"
                    placeholder="Enter report description"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
                    <select
                      value={reportBuilder.reportType}
                      onChange={(e) => setReportBuilder({ ...reportBuilder, reportType: e.target.value })}
                      className="input-field"
                    >
                      <option value="chart">Chart</option>
                      <option value="table">Table</option>
                      <option value="dashboard">Dashboard</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Data Source</label>
                    <select
                      value={reportBuilder.dataSource}
                      onChange={(e) => setReportBuilder({ ...reportBuilder, dataSource: e.target.value })}
                      className="input-field"
                    >
                      <option value="sales">Sales</option>
                      <option value="inventory">Inventory</option>
                      <option value="customers">Customers</option>
                      <option value="orders">Orders</option>
                    </select>
                  </div>
                </div>
                
                {reportBuilder.reportType === 'chart' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Chart Type</label>
                    <select
                      value={reportBuilder.chartType}
                      onChange={(e) => setReportBuilder({ ...reportBuilder, chartType: e.target.value })}
                      className="input-field"
                    >
                      <option value="line">Line Chart</option>
                      <option value="bar">Bar Chart</option>
                      <option value="pie">Pie Chart</option>
                      <option value="doughnut">Doughnut Chart</option>
                      <option value="area">Area Chart</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowCreateReportModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateReport}
                  disabled={!reportBuilder.name}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdvancedAnalytics