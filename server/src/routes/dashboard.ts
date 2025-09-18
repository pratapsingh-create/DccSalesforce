import express from 'express'
import { getConnection } from '../config/database'
import { AuthenticatedRequest } from '../middleware/auth'

const router = express.Router()

// Get dashboard metrics
router.get('/metrics', async (req: AuthenticatedRequest, res) => {
  try {
    const { startDate, endDate, userId, role } = req.query
    const connection = await getConnection()

    // Build base query conditions based on user role and permissions
    let whereConditions = "WHERE 1=1"
    const request = connection.request()

    if (startDate) {
      whereConditions += " AND CAST(CreatedAt AS DATE) >= @startDate"
      request.input('startDate', startDate)
    }
    if (endDate) {
      whereConditions += " AND CAST(CreatedAt AS DATE) <= @endDate"
      request.input('endDate', endDate)
    }

    // Role-based data filtering
    if (role !== 'admin') {
      if (req.user?.depotId) {
        whereConditions += " AND DepotId = @depotId"
        request.input('depotId', req.user.depotId)
      }
      if (req.user?.zoneId) {
        whereConditions += " AND ZoneId = @zoneId"
        request.input('zoneId', req.user.zoneId)
      }
      if (role === 'sales_person') {
        whereConditions += " AND SalesPersonId = @salesPersonId"
        request.input('salesPersonId', req.user?.id)
      }
    }

    // Get basic metrics (mock data for now - replace with actual queries)
    const metrics = {
      totalSales: 125000,
      totalOrders: 450,
      totalCustomers: 89,
      totalRevenue: 875000,
      salesGrowth: 12.5,
      orderGrowth: 8.3,
      customerGrowth: 15.2,
      revenueGrowth: 18.7,
      topProducts: [
        { id: '1', name: 'Product A', sales: 1250, revenue: 25000 },
        { id: '2', name: 'Product B', sales: 980, revenue: 19600 },
        { id: '3', name: 'Product C', sales: 750, revenue: 15000 },
        { id: '4', name: 'Product D', sales: 620, revenue: 12400 },
        { id: '5', name: 'Product E', sales: 450, revenue: 9000 },
      ],
      salesByRegion: [
        { region: 'North Zone', sales: 45000, target: 50000 },
        { region: 'South Zone', sales: 38000, target: 40000 },
        { region: 'East Zone', sales: 42000, target: 45000 },
        { region: 'West Zone', sales: 35000, target: 38000 },
      ],
      recentOrders: [
        { id: '1', customerName: 'ABC Store', amount: 2500, status: 'completed', date: new Date().toISOString() },
        { id: '2', customerName: 'XYZ Market', amount: 1800, status: 'pending', date: new Date().toISOString() },
        { id: '3', customerName: 'DEF Shop', amount: 3200, status: 'completed', date: new Date().toISOString() },
        { id: '4', customerName: 'GHI Store', amount: 1500, status: 'processing', date: new Date().toISOString() },
        { id: '5', customerName: 'JKL Market', amount: 2800, status: 'completed', date: new Date().toISOString() },
      ],
      salesTrend: generateSalesTrendData(),
    }

    res.json(metrics)
  } catch (error) {
    console.error('Get dashboard metrics error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Helper function to generate sales trend data
function generateSalesTrendData() {
  const data = []
  const today = new Date()
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    
    data.push({
      date: date.toISOString().split('T')[0],
      sales: Math.floor(Math.random() * 5000) + 2000,
      target: Math.floor(Math.random() * 1000) + 4000,
    })
  }
  
  return data
}

export default router