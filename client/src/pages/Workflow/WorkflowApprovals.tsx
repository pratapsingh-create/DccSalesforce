import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  fetchWorkflows,
  fetchPendingApprovals,
  fetchMyApprovals,
  processApproval,
  escalateWorkflow,
  cancelWorkflow,
  setSelectedWorkflow,
} from '../../store/slices/workflowSlice'
import {
  ClipboardDocumentCheckIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ArrowUpIcon,
  ChatBubbleLeftRightIcon,
  UserIcon,
  CalendarIcon,
} from '@heroicons/react/24/outline'
import { format, formatDistanceToNow } from 'date-fns'

const WorkflowApprovals: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { workflows, pendingApprovals, myApprovals, selectedWorkflow, loading } = useSelector((state: RootState) => state.workflow)
  const { user } = useSelector((state: RootState) => state.auth)
  
  const [selectedTab, setSelectedTab] = useState<'pending' | 'my_approvals' | 'all_workflows'>('pending')
  const [showApprovalModal, setShowApprovalModal] = useState(false)
  const [selectedWorkflowForApproval, setSelectedWorkflowForApproval] = useState<any>(null)
  const [approvalAction, setApprovalAction] = useState<'approve' | 'reject' | 'request_info'>('approve')
  const [approvalComments, setApprovalComments] = useState('')

  useEffect(() => {
    dispatch(fetchWorkflows())
    dispatch(fetchPendingApprovals(user?.id))
    dispatch(fetchMyApprovals())
  }, [dispatch, user?.id])

  const getWorkflowTypeIcon = (type: string) => {
    switch (type) {
      case 'discount_approval':
        return <ClipboardDocumentCheckIcon className="h-5 w-5 text-blue-500" />
      case 'credit_approval':
        return <ClipboardDocumentCheckIcon className="h-5 w-5 text-green-500" />
      case 'order_adjustment':
        return <ClipboardDocumentCheckIcon className="h-5 w-5 text-purple-500" />
      case 'return_approval':
        return <ClipboardDocumentCheckIcon className="h-5 w-5 text-orange-500" />
      case 'price_change':
        return <ClipboardDocumentCheckIcon className="h-5 w-5 text-red-500" />
      case 'promotion_approval':
        return <ClipboardDocumentCheckIcon className="h-5 w-5 text-indigo-500" />
      default:
        return <ClipboardDocumentCheckIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending', icon: ClockIcon },
      in_progress: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'In Progress', icon: ClockIcon },
      approved: { bg: 'bg-green-100', text: 'text-green-800', label: 'Approved', icon: CheckCircleIcon },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected', icon: XCircleIcon },
      cancelled: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Cancelled', icon: XCircleIcon },
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending
    const IconComponent = config.icon
    
    return (
      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>
        <IconComponent className="h-3 w-3 mr-1" />
        {config.label}
      </span>
    )
  }

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      low: { bg: 'bg-gray-100', text: 'text-gray-800' },
      medium: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      high: { bg: 'bg-orange-100', text: 'text-orange-800' },
      urgent: { bg: 'bg-red-100', text: 'text-red-800' },
    }
    
    const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.medium
    
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>
        {priority.toUpperCase()}
      </span>
    )
  }

  const handleApproval = (workflow: any, action: 'approve' | 'reject' | 'request_info') => {
    setSelectedWorkflowForApproval(workflow)
    setApprovalAction(action)
    setShowApprovalModal(true)
  }

  const submitApproval = () => {
    if (selectedWorkflowForApproval) {
      const currentStep = selectedWorkflowForApproval.steps.find((step: any) => 
        step.stepNumber === selectedWorkflowForApproval.currentStep
      )
      
      dispatch(processApproval({
        workflowId: selectedWorkflowForApproval.id,
        stepId: currentStep?.id,
        action: approvalAction,
        comments: approvalComments,
      }))
      
      setShowApprovalModal(false)
      setApprovalComments('')
      setSelectedWorkflowForApproval(null)
    }
  }

  const handleEscalate = (workflowId: string) => {
    dispatch(escalateWorkflow({
      workflowId,
      escalationReason: 'Manual escalation by approver',
    }))
  }

  const getWorkflowTypeLabel = (type: string) => {
    return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workflow & Approvals</h1>
          <p className="text-gray-600">Manage approval workflows and process requests</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500">
            {pendingApprovals.length} pending approvals
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-500">
              <ClockIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Approvals</p>
              <p className="text-2xl font-bold text-gray-900">{pendingApprovals.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500">
              <ClipboardDocumentCheckIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-gray-900">
                {workflows.filter(w => w.status === 'in_progress').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <CheckCircleIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Approved Today</p>
              <p className="text-2xl font-bold text-gray-900">
                {workflows.filter(w => 
                  w.status === 'approved' && 
                  new Date(w.finalApprovedAt || '').toDateString() === new Date().toDateString()
                ).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-red-500">
              <ExclamationTriangleIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Urgent</p>
              <p className="text-2xl font-bold text-gray-900">
                {workflows.filter(w => w.priority === 'urgent' && w.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'pending', label: 'Pending Approvals', count: pendingApprovals.length },
            { key: 'my_approvals', label: 'My Approvals', count: myApprovals.length },
            { key: 'all_workflows', label: 'All Workflows', count: workflows.length },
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
      {selectedTab === 'pending' && (
        <div className="space-y-4">
          {pendingApprovals.map((workflow) => (
            <div key={workflow.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  {getWorkflowTypeIcon(workflow.workflowType)}
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {getWorkflowTypeLabel(workflow.workflowType)}
                      </h3>
                      {getStatusBadge(workflow.status)}
                      {getPriorityBadge(workflow.priority)}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Reference: {workflow.referenceNumber}</p>
                        <p className="text-sm text-gray-600">Requested by: {workflow.requestedByName}</p>
                        <p className="text-sm text-gray-600">
                          Request Date: {format(new Date(workflow.requestDate), 'MMM dd, yyyy HH:mm')}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">
                          Current Step: {workflow.currentStep} of {workflow.totalSteps}
                        </p>
                        <p className="text-sm text-gray-600">
                          Time Elapsed: {formatDistanceToNow(new Date(workflow.requestDate), { addSuffix: true })}
                        </p>
                      </div>
                    </div>

                    {/* Request Data */}
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Request Details:</h4>
                      <div className="space-y-1">
                        {Object.entries(workflow.requestData).map(([key, value]) => (
                          <div key={key} className="flex justify-between text-sm">
                            <span className="text-gray-600 capitalize">{key.replace('_', ' ')}:</span>
                            <span className="font-medium text-gray-900">
                              {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Workflow Steps */}
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Approval Steps:</h4>
                      <div className="space-y-2">
                        {workflow.steps.map((step: any) => (
                          <div key={step.id} className={`flex items-center space-x-3 p-2 rounded ${
                            step.stepNumber === workflow.currentStep ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'
                          }`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                              step.status === 'approved' ? 'bg-green-500 text-white' :
                              step.status === 'rejected' ? 'bg-red-500 text-white' :
                              step.stepNumber === workflow.currentStep ? 'bg-blue-500 text-white' :
                              'bg-gray-300 text-gray-600'
                            }`}>
                              {step.stepNumber}
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{step.stepName}</p>
                              <p className="text-xs text-gray-500">{step.assignedRole}</p>
                            </div>
                            {step.status && (
                              <div className="text-xs text-gray-500">
                                {step.status} {step.processedAt && `on ${format(new Date(step.processedAt), 'MMM dd')}`}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleEscalate(workflow.id)}
                  className="btn-secondary flex items-center text-sm"
                >
                  <ArrowUpIcon className="h-4 w-4 mr-1" />
                  Escalate
                </button>
                <button
                  onClick={() => handleApproval(workflow, 'request_info')}
                  className="btn-secondary flex items-center text-sm"
                >
                  <ChatBubbleLeftRightIcon className="h-4 w-4 mr-1" />
                  Request Info
                </button>
                <button
                  onClick={() => handleApproval(workflow, 'reject')}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center"
                >
                  <XCircleIcon className="h-4 w-4 mr-1" />
                  Reject
                </button>
                <button
                  onClick={() => handleApproval(workflow, 'approve')}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center"
                >
                  <CheckCircleIcon className="h-4 w-4 mr-1" />
                  Approve
                </button>
              </div>
            </div>
          ))}

          {pendingApprovals.length === 0 && (
            <div className="text-center py-12">
              <ClipboardDocumentCheckIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No pending approvals</h3>
              <p className="mt-1 text-sm text-gray-500">
                All approval requests have been processed.
              </p>
            </div>
          )}
        </div>
      )}

      {selectedTab === 'my_approvals' && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="table-header">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reference
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Processed Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {myApprovals.map((workflow) => (
                  <tr key={workflow.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="flex items-center">
                        {getWorkflowTypeIcon(workflow.workflowType)}
                        <span className="ml-2 text-sm font-medium text-gray-900">
                          {getWorkflowTypeLabel(workflow.workflowType)}
                        </span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{workflow.referenceNumber}</div>
                    </td>
                    <td className="table-cell">
                      {getStatusBadge(workflow.status)}
                    </td>
                    <td className="table-cell">
                      {getPriorityBadge(workflow.priority)}
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">
                        {workflow.finalApprovedAt || workflow.rejectedAt ? 
                          format(new Date(workflow.finalApprovedAt || workflow.rejectedAt || ''), 'MMM dd, yyyy') :
                          '-'
                        }
                      </div>
                    </td>
                    <td className="table-cell">
                      <button
                        onClick={() => setSelectedWorkflow(workflow)}
                        className="text-primary-600 hover:text-primary-900 text-sm"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedTab === 'all_workflows' && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="table-header">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reference
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Requested By
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Progress
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Request Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {workflows.map((workflow) => (
                  <tr key={workflow.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="flex items-center">
                        {getWorkflowTypeIcon(workflow.workflowType)}
                        <span className="ml-2 text-sm font-medium text-gray-900">
                          {getWorkflowTypeLabel(workflow.workflowType)}
                        </span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{workflow.referenceNumber}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{workflow.requestedByName}</div>
                    </td>
                    <td className="table-cell">
                      {getStatusBadge(workflow.status)}
                    </td>
                    <td className="table-cell">
                      {getPriorityBadge(workflow.priority)}
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div
                            className="bg-primary-600 h-2 rounded-full"
                            style={{
                              width: `${(workflow.currentStep / workflow.totalSteps) * 100}%`
                            }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-500">
                          {workflow.currentStep}/{workflow.totalSteps}
                        </span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">
                        {format(new Date(workflow.requestDate), 'MMM dd, yyyy')}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Approval Modal */}
      {showApprovalModal && selectedWorkflowForApproval && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {approvalAction === 'approve' ? 'Approve Request' :
                 approvalAction === 'reject' ? 'Reject Request' :
                 'Request Additional Information'}
              </h3>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  {getWorkflowTypeLabel(selectedWorkflowForApproval.workflowType)} - {selectedWorkflowForApproval.referenceNumber}
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comments {approvalAction === 'reject' ? '(Required)' : '(Optional)'}
                </label>
                <textarea
                  value={approvalComments}
                  onChange={(e) => setApprovalComments(e.target.value)}
                  rows={4}
                  className="input-field"
                  placeholder={
                    approvalAction === 'approve' ? 'Add any approval comments...' :
                    approvalAction === 'reject' ? 'Please provide reason for rejection...' :
                    'What additional information do you need?'
                  }
                />
              </div>

              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={() => setShowApprovalModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={submitApproval}
                  disabled={approvalAction === 'reject' && !approvalComments.trim()}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    approvalAction === 'approve' ? 'bg-green-600 hover:bg-green-700 text-white' :
                    approvalAction === 'reject' ? 'bg-red-600 hover:bg-red-700 text-white' :
                    'bg-blue-600 hover:bg-blue-700 text-white'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {approvalAction === 'approve' ? 'Approve' :
                   approvalAction === 'reject' ? 'Reject' :
                   'Request Info'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default WorkflowApprovals