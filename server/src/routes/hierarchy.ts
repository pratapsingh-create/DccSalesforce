import express from 'express'
import { getConnection } from '../config/database'
import { AuthenticatedRequest, authorize } from '../middleware/auth'

const router = express.Router()

// Get all companies
router.get('/companies', authorize(['admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const connection = await getConnection()
    const result = await connection.request().query(`
      SELECT * FROM Companies 
      WHERE IsActive = 1 
      ORDER BY Name
    `)

    res.json(result.recordset)
  } catch (error) {
    console.error('Get companies error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Create company
router.post('/companies', authorize(['admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const {
      name,
      code,
      address,
      city,
      state,
      country,
      zipCode,
      phoneNumber,
      email,
      website,
      logo,
    } = req.body

    const connection = await getConnection()
    const result = await connection
      .request()
      .input('name', name)
      .input('code', code)
      .input('address', address)
      .input('city', city)
      .input('state', state)
      .input('country', country)
      .input('zipCode', zipCode)
      .input('phoneNumber', phoneNumber)
      .input('email', email)
      .input('website', website)
      .input('logo', logo)
      .query(`
        INSERT INTO Companies (Name, Code, Address, City, State, Country, ZipCode, PhoneNumber, Email, Website, Logo)
        OUTPUT INSERTED.*
        VALUES (@name, @code, @address, @city, @state, @country, @zipCode, @phoneNumber, @email, @website, @logo)
      `)

    res.status(201).json(result.recordset[0])
  } catch (error) {
    console.error('Create company error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Get depots
router.get('/depots', async (req: AuthenticatedRequest, res) => {
  try {
    const { companyId } = req.query
    const connection = await getConnection()
    
    let query = `
      SELECT d.*, c.Name as CompanyName,
             um.FirstName + ' ' + um.LastName as ManagerName,
             us.FirstName + ' ' + us.LastName as SupervisorName,
             uc.FirstName + ' ' + uc.LastName as CoordinatorName
      FROM Depots d
      LEFT JOIN Companies c ON d.CompanyId = c.Id
      LEFT JOIN Users um ON d.ManagerId = um.Id
      LEFT JOIN Users us ON d.SupervisorId = us.Id
      LEFT JOIN Users uc ON d.CoordinatorId = uc.Id
      WHERE d.IsActive = 1
    `

    const request = connection.request()
    
    if (companyId) {
      query += ' AND d.CompanyId = @companyId'
      request.input('companyId', companyId)
    } else if (req.user?.role !== 'admin') {
      query += ' AND d.CompanyId = @userCompanyId'
      request.input('userCompanyId', req.user?.companyId)
    }

    query += ' ORDER BY d.Name'

    const result = await request.query(query)
    res.json(result.recordset)
  } catch (error) {
    console.error('Get depots error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Create depot
router.post('/depots', authorize(['admin', 'sales_manager']), async (req: AuthenticatedRequest, res) => {
  try {
    const {
      companyId,
      name,
      code,
      address,
      city,
      state,
      zipCode,
      phoneNumber,
      email,
      managerId,
      supervisorId,
      coordinatorId,
      latitude,
      longitude,
    } = req.body

    const connection = await getConnection()
    const result = await connection
      .request()
      .input('companyId', companyId)
      .input('name', name)
      .input('code', code)
      .input('address', address)
      .input('city', city)
      .input('state', state)
      .input('zipCode', zipCode)
      .input('phoneNumber', phoneNumber)
      .input('email', email)
      .input('managerId', managerId)
      .input('supervisorId', supervisorId)
      .input('coordinatorId', coordinatorId)
      .input('latitude', latitude)
      .input('longitude', longitude)
      .query(`
        INSERT INTO Depots (CompanyId, Name, Code, Address, City, State, ZipCode, PhoneNumber, Email, ManagerId, SupervisorId, CoordinatorId, Latitude, Longitude)
        OUTPUT INSERTED.*
        VALUES (@companyId, @name, @code, @address, @city, @state, @zipCode, @phoneNumber, @email, @managerId, @supervisorId, @coordinatorId, @latitude, @longitude)
      `)

    res.status(201).json(result.recordset[0])
  } catch (error) {
    console.error('Create depot error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Get zones
router.get('/zones', async (req: AuthenticatedRequest, res) => {
  try {
    const { depotId } = req.query
    const connection = await getConnection()
    
    let query = `
      SELECT z.*, d.Name as DepotName,
             u.FirstName + ' ' + u.LastName as SupervisorName
      FROM Zones z
      LEFT JOIN Depots d ON z.DepotId = d.Id
      LEFT JOIN Users u ON z.SupervisorId = u.Id
      WHERE z.IsActive = 1
    `

    const request = connection.request()
    
    if (depotId) {
      query += ' AND z.DepotId = @depotId'
      request.input('depotId', depotId)
    } else if (req.user?.depotId) {
      query += ' AND z.DepotId = @userDepotId'
      request.input('userDepotId', req.user.depotId)
    }

    query += ' ORDER BY z.Name'

    const result = await request.query(query)
    res.json(result.recordset)
  } catch (error) {
    console.error('Get zones error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Create zone
router.post('/zones', authorize(['admin', 'sales_manager', 'sales_supervisor']), async (req: AuthenticatedRequest, res) => {
  try {
    const { depotId, name, code, description, supervisorId } = req.body

    const connection = await getConnection()
    const result = await connection
      .request()
      .input('depotId', depotId)
      .input('name', name)
      .input('code', code)
      .input('description', description)
      .input('supervisorId', supervisorId)
      .query(`
        INSERT INTO Zones (DepotId, Name, Code, Description, SupervisorId)
        OUTPUT INSERTED.*
        VALUES (@depotId, @name, @code, @description, @supervisorId)
      `)

    res.status(201).json(result.recordset[0])
  } catch (error) {
    console.error('Create zone error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Get routes
router.get('/routes', async (req: AuthenticatedRequest, res) => {
  try {
    const { zoneId, depotId } = req.query
    const connection = await getConnection()
    
    let query = `
      SELECT r.*, z.Name as ZoneName, d.Name as DepotName,
             u.FirstName + ' ' + u.LastName as SalesPersonName
      FROM Routes r
      LEFT JOIN Zones z ON r.ZoneId = z.Id
      LEFT JOIN Depots d ON r.DepotId = d.Id
      LEFT JOIN Users u ON r.SalesPersonId = u.Id
      WHERE r.IsActive = 1
    `

    const request = connection.request()
    
    if (zoneId) {
      query += ' AND r.ZoneId = @zoneId'
      request.input('zoneId', zoneId)
    } else if (depotId) {
      query += ' AND r.DepotId = @depotId'
      request.input('depotId', depotId)
    } else if (req.user?.zoneId) {
      query += ' AND r.ZoneId = @userZoneId'
      request.input('userZoneId', req.user.zoneId)
    } else if (req.user?.depotId) {
      query += ' AND r.DepotId = @userDepotId'
      request.input('userDepotId', req.user.depotId)
    }

    query += ' ORDER BY r.Name'

    const result = await request.query(query)
    res.json(result.recordset)
  } catch (error) {
    console.error('Get routes error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Create route
router.post('/routes', authorize(['admin', 'sales_manager', 'sales_supervisor']), async (req: AuthenticatedRequest, res) => {
  try {
    const {
      zoneId,
      depotId,
      name,
      code,
      description,
      salesPersonId,
      startLocation,
      endLocation,
      estimatedDistance,
      estimatedTime,
    } = req.body

    const connection = await getConnection()
    const result = await connection
      .request()
      .input('zoneId', zoneId)
      .input('depotId', depotId)
      .input('name', name)
      .input('code', code)
      .input('description', description)
      .input('salesPersonId', salesPersonId)
      .input('startLocation', startLocation)
      .input('endLocation', endLocation)
      .input('estimatedDistance', estimatedDistance)
      .input('estimatedTime', estimatedTime)
      .query(`
        INSERT INTO Routes (ZoneId, DepotId, Name, Code, Description, SalesPersonId, StartLocation, EndLocation, EstimatedDistance, EstimatedTime)
        OUTPUT INSERTED.*
        VALUES (@zoneId, @depotId, @name, @code, @description, @salesPersonId, @startLocation, @endLocation, @estimatedDistance, @estimatedTime)
      `)

    res.status(201).json(result.recordset[0])
  } catch (error) {
    console.error('Create route error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

export default router