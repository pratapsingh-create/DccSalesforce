import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  fetchPayments,
  fetchCreditLimits,
  fetchPaymentReminders,
  fetchSettlements,
  createPayment,
  verifyPayment,
  sendPaymentReminder,
  createSettlement,
  setFilters,
  clearFilters,
} from '../../store/slices/paymentsSlice'
import {
  PlusIcon,
  FunnelIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  BanknotesIcon,
  CreditCardIcon,
  DocumentTextIcon,
  PhoneIcon,
  EnvelopeIcon,
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

const PaymentsTracking: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { payments, creditLimits, reminders, settlements, loading, filters } = useSelector((state: RootState) => state.payments)
  const { user } = useSelector((state: RootState) => state.auth)
  
  const [selectedTab, setSelectedTab] = useState<'payments' | 'credit' | 'reminders' | 'settlements'>('payments')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    dispatch(fetchPayments())
    dispatch(fetchCreditLimits())
    dispatch(fetchPaymentReminders())
    dispatch(fetchSettlements())
  }, [dispatch])

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'cash':
        return <BanknotesIcon className="h-5 w-5 text-green-500" />
      case 'cheque':
        return <DocumentTextIcon className="h-5 w-5 text-blue-500" />
      case 'bank_transfer':
        return <CreditCardIcon className="h-5 w-5 text-purple-500" />
      case 'credit_card':
        return <CreditCardIcon className="h-5 w-5 text-orange-500" />
      case 'digital_wallet':
        return <CreditCardIcon className="h-5 w-5 text-indigo-500" />
      default:
        return <CurrencyDollarIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
      verified: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Verified' },
      deposited: { bg: 'bg-green-100', text: 'text-green-800', label: 'Deposited' },
      bounced: { bg: 'bg-red-100', text: 'text-red-800', label: 'Bounced' },
      cancelled: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Cancelled' },
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending
    
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    )
  }

  const getCreditScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  // Payment collection summary
  const paymentSummary = {
    totalCollected: payments.reduce((sum, p) => p.status === 'deposited' ? sum + p.amount : sum, 0),
    pendingVerification: payments.filter(p => p.status === 'pending').length,
    overdueCustomers: creditLimits.filter(c => c.overdueDays > 0).length,
    totalOutstanding: creditLimits.reduce((sum, c) => sum + c.outstandingAmount, 0),
  }

  const paymentTrendData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Collections',
        data: [45000, 52000, 48000, 61000, 55000, 67000],
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Outstanding',
        data: [25000, 28000, 22000, 35000, 30000, 40000],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
      },
    ],
  }

  const paymentMethodData = {
    labels: ['Cash', 'Cheque', 'Bank Transfer', 'Credit Card', 'Digital Wallet'],
    datasets: [
      {
        data: [45, 25, 15, 10, 5],
        backgroundColor: [
          '#10B981',
          '#3B82F6',
          '#8B5CF6',
          '#F59E0B',
          '#6366F1',
        ],
      },
    ],
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments & Collections</h1>
          <p className="text-gray-600">Track payments, credit limits, and collection activities</p>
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
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Record Payment
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <CurrencyDollarIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Collected</p>
              <p className="text-2xl font-bold text-gray-900">
                ${paymentSummary.totalCollected.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-500">
              <ClockIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Verification</p>
              <p className="text-2xl font-bold text-gray-900">
                {paymentSummary.pendingVerification}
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
              <p className="text-sm font-medium text-gray-600">Overdue Customers</p>
              <p className="text-2xl font-bold text-gray-900">
                {paymentSummary.overdueCustomers}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-orange-500">
              <BanknotesIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Outstanding</p>
              <p className="text-2xl font-bold text-gray-900">
                ${paymentSummary.totalOutstanding.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'payments', label: 'Payments', count: payments.length },
            { key: 'credit', label: 'Credit Limits', count: creditLimits.length },
            { key: 'reminders', label: 'Reminders', count: reminders.filter(r => r.status === 'sent').length },
            { key: 'settlements', label: 'Settlements', count: settlements.filter(s => s.status === 'pending').length },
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Trends</h3>
          <div className="h-64">
            <Line
              data={paymentTrendData}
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
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Methods</h3>
          <div className="h-64">
            <Doughnut
              data={paymentMethodData}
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
      </div>

      {/* Tab Content */}
      {selectedTab === 'payments' && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="table-header">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Collector
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{payment.customerName}</div>
                        {payment.invoiceNumber && (
                          <div className="text-sm text-gray-500">Invoice: {payment.invoiceNumber}</div>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm font-medium text-gray-900">
                        ${payment.amount.toLocaleString()}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center">
                        {getPaymentMethodIcon(payment.paymentMethod)}
                        <span className="ml-2 text-sm text-gray-900 capitalize">
                          {payment.paymentMethod.replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="table-cell">
                      {getStatusBadge(payment.status)}
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">
                        {format(new Date(payment.paymentDate), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{payment.collectorName}</div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-2">
                        {payment.status === 'pending' && (user?.role === 'admin' || user?.role === 'sales_manager') && (
                          <button
                            onClick={() => dispatch(verifyPayment({ paymentId: payment.id, verified: true }))}
                            className="text-green-600 hover:text-green-900"
                          >
                            <CheckCircleIcon className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedTab === 'credit' && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="table-header">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Credit Limit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Outstanding
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Available Credit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Overdue Days
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Credit Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {creditLimits.map((credit) => (
                  <tr key={credit.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="text-sm font-medium text-gray-900">{credit.customerName}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">${credit.creditLimit.toLocaleString()}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">${credit.outstandingAmount.toLocaleString()}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">${credit.availableCredit.toLocaleString()}</div>
                    </td>
                    <td className="table-cell">
                      <div className={`text-sm ${credit.overdueDays > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                        {credit.overdueDays} days
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className={`text-sm font-medium ${getCreditScoreColor(credit.creditScore)}`}>
                        {credit.creditScore}/100
                      </div>
                    </td>
                    <td className="table-cell">
                      {credit.isBlocked ? (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                          Blocked
                        </span>
                      ) : (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedTab === 'reminders' && (
        <div className="space-y-4">
          {reminders.map((reminder) => (
            <div key={reminder.id} className="card">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-full ${
                    reminder.reminderType === 'sms' ? 'bg-blue-100' :
                    reminder.reminderType === 'email' ? 'bg-green-100' :
                    reminder.reminderType === 'call' ? 'bg-yellow-100' :
                    'bg-purple-100'
                  }`}>
                    {reminder.reminderType === 'sms' || reminder.reminderType === 'call' ? (
                      <PhoneIcon className="h-5 w-5 text-blue-600" />
                    ) : (
                      <EnvelopeIcon className="h-5 w-5 text-green-600" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">{reminder.customerName}</h4>
                    <p className="text-sm text-gray-500">
                      Invoice: {reminder.invoiceNumber} • ${reminder.amount.toLocaleString()} • {reminder.overdueDays} days overdue
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-900">
                    {format(new Date(reminder.reminderDate), 'MMM dd, yyyy')}
                  </p>
                  <p className={`text-xs ${
                    reminder.status === 'sent' ? 'text-blue-600' :
                    reminder.status === 'acknowledged' ? 'text-yellow-600' :
                    reminder.status === 'paid' ? 'text-green-600' :
                    'text-red-600'
                  }`}>
                    {reminder.status.charAt(0).toUpperCase() + reminder.status.slice(1)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedTab === 'settlements' && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="table-header">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Collector
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Settlement Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cash
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cheque
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bank Transfer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {settlements.map((settlement) => (
                  <tr key={settlement.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="text-sm font-medium text-gray-900">{settlement.collectorName}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">
                        {format(new Date(settlement.settlementDate), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm font-medium text-gray-900">
                        ${settlement.totalAmount.toLocaleString()}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">${settlement.cashAmount.toLocaleString()}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">${settlement.chequeAmount.toLocaleString()}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">${settlement.bankTransferAmount.toLocaleString()}</div>
                    </td>
                    <td className="table-cell">
                      {getStatusBadge(settlement.status)}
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

export default PaymentsTracking