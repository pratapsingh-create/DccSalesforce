import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  fetchAuditLogs,
  fetchComplianceReports,
  fetchSecurityEvents,
  generateComplianceReport,
  exportComplianceReport,
  updateSecurityEvent,
  searchAuditLogs,
  setFilters,
  clearFilters,
  setPagination,
} from '../../store/slices/auditSlice'
import {
  DocumentTextIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
  ClockIcon,
  UserIcon,
  ComputerDesktopIcon,
  EyeIcon,
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'

const AuditLogs: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const {
    auditLogs,
    complianceReports,
    securityEvents,
    loading,
    filters,
    pagination,
  } = useSelector((state: RootState) => state.audit)
  const { user } = useSelector((state: RootState) => state.auth)
  
  const [selectedTab, setSelectedTab] = useState<'logs' | 'reports' | 'security'>('logs')
  const [showFilters, setShowFilters] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showReportModal, setShowReportModal] = useState(false)
  const [selectedLogDetails, setSelectedLogDetails] = useState<any>(null)

  useEffect(() => {
    dispatch(fetchAuditLogs())
    dispatch(fetchComplianceReports())
    dispatch(fetchSecurityEvents())
  }, [dispatch])

  const handleSearch = () => {
    if (searchQuery.trim()) {
      dispatch(searchAuditLogs({
        query: searchQuery,
        filters,
      }))
    } else {
      dispatch(fetchAuditLogs())
    }
  }

  const handlePageChange = (page: number) => {
    dispatch(setPagination({ page }))
    dispatch(fetchAuditLogs({ ...filters, page }))
  }

  const getSeverityBadge = (severity: string) => {
    const severityConfig = {
      low: { bg: 'bg-gray-100', text: 'text-gray-800' },
      medium: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      high: { bg: 'bg-orange-100', text: 'text-orange-800' },
      critical: { bg: 'bg-red-100', text: 'text-red-800' },
    }
    
    const config = severityConfig[severity as keyof typeof severityConfig] || severityConfig.medium
    
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>
        {severity.toUpperCase()}
      </span>
    )
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'authentication':
        return <UserIcon className="h-5 w-5 text-blue-500" />
      case 'authorization':
        return <ShieldCheckIcon className="h-5 w-5 text-green-500" />
      case 'data_modification':
        return <DocumentTextIcon className="h-5 w-5 text-purple-500" />
      case 'system_access':
        return <ComputerDesktopIcon className="h-5 w-5 text-orange-500" />
      case 'configuration':
        return <ComputerDesktopIcon className="h-5 w-5 text-red-500" />
      case 'security':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />
      default:
        return <DocumentTextIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getSecurityEventStatusBadge = (status: string) => {
    const statusConfig = {
      open: { bg: 'bg-red-100', text: 'text-red-800' },
      investigating: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      resolved: { bg: 'bg-green-100', text: 'text-green-800' },
      false_positive: { bg: 'bg-gray-100', text: 'text-gray-800' },
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.open
    
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>
        {status.replace('_', ' ').toUpperCase()}
      </span>
    )
  }

  const handleGenerateReport = () => {
    const reportData = {
      reportType: 'user_activity',
      title: 'User Activity Report',
      description: 'Comprehensive user activity analysis',
      dateRange: {
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
      },
      filters: {},
      exportFormats: ['pdf', 'excel'],
    }
    
    dispatch(generateComplianceReport(reportData))
    setShowReportModal(false)
  }

  const auditSummary = {
    totalLogs: auditLogs.length,
    criticalEvents: auditLogs.filter(log => log.severity === 'critical').length,
    securityIncidents: securityEvents.filter(event => event.status === 'open').length,
    uniqueUsers: new Set(auditLogs.map(log => log.userId)).size,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit Logs & Compliance</h1>
          <p className="text-gray-600">Track system activities and generate compliance reports</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center"
          >
            <FunnelIcon className="h-4 w-4 mr-2" />
            Filters
          </button>
          <button
            onClick={() => setShowReportModal(true)}
            className="btn-primary flex items-center"
          >
            <DocumentTextIcon className="h-4 w-4 mr-2" />
            Generate Report
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500">
              <DocumentTextIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Logs</p>
              <p className="text-2xl font-bold text-gray-900">{auditSummary.totalLogs.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-red-500">
              <ExclamationTriangleIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Critical Events</p>
              <p className="text-2xl font-bold text-gray-900">{auditSummary.criticalEvents}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-orange-500">
              <ShieldCheckIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Security Incidents</p>
              <p className="text-2xl font-bold text-gray-900">{auditSummary.securityIncidents}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <UserIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Unique Users</p>
              <p className="text-2xl font-bold text-gray-900">{auditSummary.uniqueUsers}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="card">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search audit logs by user, action, entity..."
                className="input-field pl-10"
              />
            </div>
          </div>
          <button
            onClick={handleSearch}
            className="btn-primary flex items-center"
          >
            <MagnifyingGlassIcon className="h-4 w-4 mr-2" />
            Search
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User</label>
              <select className="input-field">
                <option value="">All Users</option>
                {/* Add user options */}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
              <select className="input-field">
                <option value="">All Actions</option>
                <option value="create">Create</option>
                <option value="update">Update</option>
                <option value="delete">Delete</option>
                <option value="login">Login</option>
                <option value="logout">Logout</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select className="input-field">
                <option value="">All Categories</option>
                <option value="authentication">Authentication</option>
                <option value="authorization">Authorization</option>
                <option value="data_modification">Data Modification</option>
                <option value="system_access">System Access</option>
                <option value="security">Security</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
              <select className="input-field">
                <option value="">All Severities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <select className="input-field">
                <option value="">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end space-x-2 mt-4">
            <button
              onClick={() => dispatch(clearFilters())}
              className="btn-secondary"
            >
              Clear
            </button>
            <button className="btn-primary">Apply Filters</button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'logs', label: 'Audit Logs', count: auditLogs.length },
            { key: 'reports', label: 'Compliance Reports', count: complianceReports.length },
            { key: 'security', label: 'Security Events', count: securityEvents.filter(e => e.status === 'open').length },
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
      {selectedTab === 'logs' && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="table-header">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Entity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Severity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    IP Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">
                        {format(new Date(log.timestamp), 'MMM dd, yyyy HH:mm:ss')}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{log.userName}</div>
                        <div className="text-sm text-gray-500">{log.userRole}</div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{log.action}</div>
                    </td>
                    <td className="table-cell">
                      <div>
                        <div className="text-sm text-gray-900">{log.entityType}</div>
                        {log.entityName && (
                          <div className="text-sm text-gray-500">{log.entityName}</div>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center">
                        {getCategoryIcon(log.category)}
                        <span className="ml-2 text-sm text-gray-900 capitalize">
                          {log.category.replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="table-cell">
                      {getSeverityBadge(log.severity)}
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{log.ipAddress}</div>
                    </td>
                    <td className="table-cell">
                      <button
                        onClick={() => setSelectedLogDetails(log)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-3 border-t border-gray-200">
            <div className="text-sm text-gray-700">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} results
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-sm text-gray-700">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {complianceReports.map((report) => (
              <div key={report.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{report.title}</h3>
                    <p className="text-sm text-gray-500 capitalize">{report.reportType.replace('_', ' ')}</p>
                  </div>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    report.status === 'completed' ? 'bg-green-100 text-green-800' :
                    report.status === 'generating' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {report.status.toUpperCase()}
                  </span>
                </div>

                <p className="text-gray-600 mb-4 line-clamp-2">{report.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Generated By:</span>
                    <span className="font-medium">{report.generatedByName}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Date Range:</span>
                    <span className="font-medium">
                      {format(new Date(report.dateRange.startDate), 'MMM dd')} - {format(new Date(report.dateRange.endDate), 'MMM dd')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Total Records:</span>
                    <span className="font-medium">{report.totalRecords.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    {format(new Date(report.generatedAt), 'MMM dd, yyyy')}
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {report.status === 'completed' && (
                      <button
                        onClick={() => dispatch(exportComplianceReport({ reportId: report.id, format: 'pdf' }))}
                        className="btn-secondary text-xs px-3 py-1 flex items-center"
                      >
                        <ArrowDownTrayIcon className="h-3 w-3 mr-1" />
                        Export
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedTab === 'security' && (
        <div className="space-y-4">
          {securityEvents.map((event) => (
            <div key={event.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className={`p-2 rounded-full ${
                    event.severity === 'critical' ? 'bg-red-100' :
                    event.severity === 'high' ? 'bg-orange-100' :
                    event.severity === 'medium' ? 'bg-yellow-100' :
                    'bg-gray-100'
                  }`}>
                    <ExclamationTriangleIcon className={`h-6 w-6 ${
                      event.severity === 'critical' ? 'text-red-600' :
                      event.severity === 'high' ? 'text-orange-600' :
                      event.severity === 'medium' ? 'text-yellow-600' :
                      'text-gray-600'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 capitalize">
                        {event.eventType.replace('_', ' ')}
                      </h3>
                      {getSeverityBadge(event.severity)}
                      {getSecurityEventStatusBadge(event.status)}
                    </div>
                    
                    <p className="text-gray-600 mb-3">{event.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">IP Address: <span className="font-medium">{event.ipAddress}</span></p>
                        {event.userName && (
                          <p className="text-gray-600">User: <span className="font-medium">{event.userName}</span></p>
                        )}
                      </div>
                      <div>
                        <p className="text-gray-600">
                          Timestamp: <span className="font-medium">{format(new Date(event.timestamp), 'MMM dd, yyyy HH:mm:ss')}</span>
                        </p>
                        {event.assignedTo && (
                          <p className="text-gray-600">Assigned To: <span className="font-medium">{event.assignedTo}</span></p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {event.status === 'open' && (user?.role === 'admin' || user?.role === 'security_admin') && (
                <div className="flex items-center justify-end space-x-2 mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => dispatch(updateSecurityEvent({
                      eventId: event.id,
                      status: 'investigating',
                      assignedTo: user.id,
                    }))}
                    className="btn-secondary text-sm"
                  >
                    Investigate
                  </button>
                  <button
                    onClick={() => dispatch(updateSecurityEvent({
                      eventId: event.id,
                      status: 'false_positive',
                      resolution: 'Marked as false positive',
                    }))}
                    className="btn-secondary text-sm"
                  >
                    False Positive
                  </button>
                  <button
                    onClick={() => dispatch(updateSecurityEvent({
                      eventId: event.id,
                      status: 'resolved',
                      resolution: 'Security incident resolved',
                    }))}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                  >
                    Resolve
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Log Details Modal */}
      {selectedLogDetails && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-3/4 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Audit Log Details</h3>
                <button
                  onClick={() => setSelectedLogDetails(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">User</label>
                    <p className="text-sm text-gray-900">{selectedLogDetails.userName} ({selectedLogDetails.userRole})</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Action</label>
                    <p className="text-sm text-gray-900">{selectedLogDetails.action}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Entity</label>
                    <p className="text-sm text-gray-900">{selectedLogDetails.entityType} - {selectedLogDetails.entityName}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Category</label>
                    <p className="text-sm text-gray-900 capitalize">{selectedLogDetails.category.replace('_', ' ')}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Timestamp</label>
                    <p className="text-sm text-gray-900">{format(new Date(selectedLogDetails.timestamp), 'MMM dd, yyyy HH:mm:ss')}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">IP Address</label>
                    <p className="text-sm text-gray-900">{selectedLogDetails.ipAddress}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">User Agent</label>
                    <p className="text-sm text-gray-900 break-all">{selectedLogDetails.userAgent}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Severity</label>
                    <div>{getSeverityBadge(selectedLogDetails.severity)}</div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded">{selectedLogDetails.description}</p>
              </div>

              {selectedLogDetails.changes && selectedLogDetails.changes.length > 0 && (
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Changes</label>
                  <div className="bg-gray-50 p-3 rounded">
                    {selectedLogDetails.changes.map((change: any, index: number) => (
                      <div key={index} className="mb-2 last:mb-0">
                        <span className="font-medium">{change.field}:</span>
                        <span className="text-red-600 line-through ml-2">{String(change.oldValue)}</span>
                        <span className="text-green-600 ml-2">{String(change.newValue)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Generate Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Generate Compliance Report</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
                  <select className="input-field">
                    <option value="user_activity">User Activity Report</option>
                    <option value="data_changes">Data Changes Report</option>
                    <option value="security_events">Security Events Report</option>
                    <option value="system_access">System Access Report</option>
                    <option value="compliance_summary">Compliance Summary</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="date" className="input-field" />
                    <input type="date" className="input-field" />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Export Formats</label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" defaultChecked />
                      PDF
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" defaultChecked />
                      Excel
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      CSV
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowReportModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerateReport}
                  className="btn-primary"
                >
                  Generate Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AuditLogs