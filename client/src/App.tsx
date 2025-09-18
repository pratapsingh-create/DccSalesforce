import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { RootState } from './store/store'
import Layout from './components/Layout/Layout'
import Login from './pages/Auth/Login'
import Dashboard from './pages/Dashboard/Dashboard'
import UserManagement from './pages/Admin/UserManagement'
import CompanyHierarchy from './pages/Admin/CompanyHierarchy'
import SalesPersonDashboard from './pages/SalesPerson/SalesPersonDashboard'
import MobileSales from './pages/MobileSales/MobileSales'
import OrderManagement from './pages/Orders/OrderManagement'
import InventoryManagement from './pages/Inventory/InventoryManagement'
import DistributorManagement from './pages/Distributors/DistributorManagement'
import RouteOptimization from './pages/Routes/RouteOptimization'
import PromotionsManagement from './pages/Promotions/PromotionsManagement'
import PaymentsTracking from './pages/Payments/PaymentsTracking'
import ReportsAnalytics from './pages/Reports/ReportsAnalytics'
import WorkflowApprovals from './pages/Workflow/WorkflowApprovals'
import AuditLogs from './pages/Audit/AuditLogs'
import NotificationCenter from './pages/Notifications/NotificationCenter'
import SurveyBuilder from './pages/Surveys/SurveyBuilder'
import VisitManagement from './pages/Visits/VisitManagement'
import AdvancedInventoryManagement from './pages/Inventory/AdvancedInventoryManagement'
import CustomerPortal from './pages/B2B/CustomerPortal'
import AdvancedAnalytics from './pages/Analytics/AdvancedAnalytics'

const App: React.FC = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth)

  if (!isAuthenticated && !localStorage.getItem("token")) {
    return <Login />
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Admin Routes */}
        {user?.role === 'admin' && (
          <>
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/hierarchy" element={<CompanyHierarchy />} />
          </>
        )}
        
        {/* Sales Person Routes */}
        {(user?.role === 'sales_person' || user?.role === 'admin') && (
          <>
            <Route path="/sales" element={<SalesPersonDashboard />} />
            <Route path="/mobile-sales" element={<MobileSales />} />
          </>
        )}
        
        {/* Common Routes */}
        <Route path="/orders" element={<OrderManagement />} />
        <Route path="/inventory" element={<InventoryManagement />} />
        <Route path="/inventory/advanced" element={<AdvancedInventoryManagement />} />
        <Route path="/distributors" element={<DistributorManagement />} />
        <Route path="/routes" element={<RouteOptimization />} />
        <Route path="/promotions" element={<PromotionsManagement />} />
        <Route path="/payments" element={<PaymentsTracking />} />
        <Route path="/reports" element={<ReportsAnalytics />} />
        <Route path="/analytics" element={<AdvancedAnalytics />} />
        <Route path="/workflow" element={<WorkflowApprovals />} />
        <Route path="/audit" element={<AuditLogs />} />
        <Route path="/notifications" element={<NotificationCenter />} />
        <Route path="/surveys" element={<SurveyBuilder />} />
        <Route path="/visits" element={<VisitManagement />} />
        <Route path="/b2b-portal" element={<CustomerPortal />} />
        
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  )
}

export default App