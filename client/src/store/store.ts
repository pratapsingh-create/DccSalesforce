import { configureStore } from '@reduxjs/toolkit'
import authSlice from './slices/authSlice'
import dashboardSlice from './slices/dashboardSlice'
import salesSlice from './slices/salesSlice'
import ordersSlice from './slices/ordersSlice'
import inventorySlice from './slices/inventorySlice'
import distributorsSlice from './slices/distributorsSlice'
import reportsSlice from './slices/reportsSlice'
import notificationsSlice from './slices/notificationsSlice'
import hierarchySlice from './slices/hierarchySlice'
import promotionsSlice from './slices/promotionsSlice'
import paymentsSlice from './slices/paymentsSlice'
import routesSlice from './slices/routesSlice'
import workflowSlice from './slices/workflowSlice'
import auditSlice from './slices/auditSlice'
import surveysSlice from './slices/surveysSlice'
import visitsSlice from './slices/visitsSlice'
import customersSlice from './slices/customersSlice'
import b2bPortalSlice from './slices/b2bPortalSlice'
import digitalSignatureSlice from './slices/digitalSignatureSlice'
import analyticsSlice from './slices/analyticsSlice'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    dashboard: dashboardSlice,
    sales: salesSlice,
    orders: ordersSlice,
    inventory: inventorySlice,
    distributors: distributorsSlice,
    reports: reportsSlice,
    notifications: notificationsSlice,
    hierarchy: hierarchySlice,
    promotions: promotionsSlice,
    payments: paymentsSlice,
    routes: routesSlice,
    workflow: workflowSlice,
    audit: auditSlice,
    surveys: surveysSlice,
    visits: visitsSlice,
    customers: customersSlice,
    b2bPortal: b2bPortalSlice,
    digitalSignature: digitalSignatureSlice,
    analytics: analyticsSlice,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch