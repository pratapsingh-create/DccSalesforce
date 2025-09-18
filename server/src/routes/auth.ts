import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import sql from 'mssql'
import { getConnection } from '../config/database'
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth'

const router = express.Router()

// Register
router.post('/register', async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      firstName,
      lastName,
      role,
      companyId,
      depotId,
      zoneId,
      phoneNumber,
      address,
      employeeId,
      reportingTo
    } = req.body

    // Validate required fields
    if (!username || !email || !password || !firstName || !lastName || !role) {
      return res.status(400).json({ 
        message: 'Username, email, password, firstName, lastName, and role are required' 
      })
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' })
    }

    // Validate password strength (minimum 6 characters)
    if (password.length < 6) {
      return res.status(400).json({ 
        message: 'Password must be at least 6 characters long' 
      })
    }

    // Validate role
    const validRoles = [
      'admin',
      'sales_manager', 
      'sales_supervisor',
      'coordinator',
      'sales_person',
      'merchandiser',
      'cooler_technician'
    ]
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role specified' })
    }

    const connection = await getConnection()

    // Check if user already exists
    const existingUser = await connection
      .request()
      .input('email', email)
      .input('username', username)
      .query(`
        SELECT Id FROM Users 
        WHERE Email = @email OR Username = @username
      `)

    if (existingUser.recordset.length > 0) {
      return res.status(409).json({ 
        message: 'User with this email or username already exists' 
      })
    }

    // Validate company exists if provided
    if (companyId) {
      try {
        const companyCheck = await connection
          .request()
          .input('companyId', sql.UniqueIdentifier, companyId)
          .query('SELECT Id FROM Companies WHERE Id = @companyId AND IsActive = 1')
        
        if (companyCheck.recordset.length === 0) {
          return res.status(400).json({ message: 'Invalid company ID' })
        }
      } catch (error) {
        return res.status(400).json({ message: 'Invalid company ID format' })
      }
    }

    // Validate depot exists if provided
    if (depotId) {
      try {
        const depotCheck = await connection
          .request()
          .input('depotId', sql.UniqueIdentifier, depotId)
          .query('SELECT Id FROM Depots WHERE Id = @depotId AND IsActive = 1')
        
        if (depotCheck.recordset.length === 0) {
          return res.status(400).json({ message: 'Invalid depot ID' })
        }
      } catch (error) {
        return res.status(400).json({ message: 'Invalid depot ID format' })
      }
    }

    // Validate zone exists if provided
    if (zoneId) {
      try {
        const zoneCheck = await connection
          .request()
          .input('zoneId', sql.UniqueIdentifier, zoneId)
          .query('SELECT Id FROM Zones WHERE Id = @zoneId AND IsActive = 1')
        
        if (zoneCheck.recordset.length === 0) {
          return res.status(400).json({ message: 'Invalid zone ID' })
        }
      } catch (error) {
        return res.status(400).json({ message: 'Invalid zone ID format' })
      }
    }

    // Hash password
    const saltRounds = 12
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Insert new user - build columns and values arrays dynamically
    const columns = ['Username', 'Email', 'PasswordHash', 'FirstName', 'LastName', 'Role', 'PhoneNumber', 'Address', 'EmployeeId', 'IsActive', 'CreatedAt']
    const values = ['@username', '@email', '@passwordHash', '@firstName', '@lastName', '@role', '@phoneNumber', '@address', '@employeeId', '1', 'GETDATE()']
    
    const insertRequest = connection.request()
      .input('username', sql.NVarChar, username)
      .input('email', sql.NVarChar, email)
      .input('passwordHash', sql.NVarChar, passwordHash)
      .input('firstName', sql.NVarChar, firstName)
      .input('lastName', sql.NVarChar, lastName)
      .input('role', sql.NVarChar, role)
      .input('phoneNumber', sql.NVarChar, phoneNumber || null)
      .input('address', sql.NVarChar, address || null)
      .input('employeeId', sql.NVarChar, employeeId || null)

    // Add optional GUID fields only if they have values
    if (companyId) {
      columns.push('CompanyId')
      values.push('@companyId')
      insertRequest.input('companyId', sql.UniqueIdentifier, companyId)
    }
    if (depotId) {
      columns.push('DepotId')
      values.push('@depotId')
      insertRequest.input('depotId', sql.UniqueIdentifier, depotId)
    }
    if (zoneId) {
      columns.push('ZoneId')
      values.push('@zoneId')
      insertRequest.input('zoneId', sql.UniqueIdentifier, zoneId)
    }
    if (reportingTo) {
      columns.push('ReportingTo')
      values.push('@reportingTo')
      insertRequest.input('reportingTo', sql.UniqueIdentifier, reportingTo)
    }

    const insertResult = await insertRequest.query(`
      INSERT INTO Users (${columns.join(', ')})
      OUTPUT INSERTED.Id
      VALUES (${values.join(', ')})
    `)

    const newUserId = insertResult.recordset[0].Id

    // Fetch the created user with joined data
    const userResult = await connection
      .request()
      .input('userId', sql.UniqueIdentifier, newUserId)
      .query(`
        SELECT u.*, c.Name as CompanyName, d.Name as DepotName, z.Name as ZoneName
        FROM Users u
        LEFT JOIN Companies c ON u.CompanyId = c.Id
        LEFT JOIN Depots d ON u.DepotId = d.Id
        LEFT JOIN Zones z ON u.ZoneId = z.Id
        WHERE u.Id = @userId
      `)

    const user = userResult.recordset[0]

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.Id, 
        email: user.Email, 
        role: user.Role,
        companyId: user.CompanyId 
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    )

    // Get user permissions based on role
    const permissions = getUserPermissions(user.Role)

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.Id,
        username: user.Username,
        email: user.Email,
        firstName: user.FirstName,
        lastName: user.LastName,
        role: user.Role,
        companyId: user.CompanyId,
        companyName: user.CompanyName,
        depotId: user.DepotId,
        depotName: user.DepotName,
        zoneId: user.ZoneId,
        zoneName: user.ZoneName,
        phoneNumber: user.PhoneNumber,
        address: user.Address,
        employeeId: user.EmployeeId,
        joiningDate: user.JoiningDate,
        reportingTo: user.ReportingTo,
        profileImage: user.ProfileImage,
        isActive: user.IsActive,
        lastLogin: user.LastLogin,
        permissions,
      },
    })
  } catch (error) {
    console.error('Registration error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const connection = await getConnection()
    const result = await connection
      .request()
      .input('email', email)
      .query(`
        SELECT u.*, c.Name as CompanyName, d.Name as DepotName, z.Name as ZoneName
        FROM Users u
        LEFT JOIN Companies c ON u.CompanyId = c.Id
        LEFT JOIN Depots d ON u.DepotId = d.Id
        LEFT JOIN Zones z ON u.ZoneId = z.Id
        WHERE u.Email = @email AND u.IsActive = 1
      `)

    if (result.recordset.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const user = result.recordset[0]
    const isValidPassword = await bcrypt.compare(password, user.PasswordHash)

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    // Update last login
    await connection
      .request()
      .input('userId', user.Id)
      .query('UPDATE Users SET LastLogin = GETDATE() WHERE Id = @userId')

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.Id, 
        email: user.Email, 
        role: user.Role,
        companyId: user.CompanyId 
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    )

    // Get user permissions based on role
    const permissions = getUserPermissions(user.Role)

    res.json({
      token,
      user: {
        id: user.Id,
        username: user.Username,
        email: user.Email,
        firstName: user.FirstName,
        lastName: user.LastName,
        role: user.Role,
        companyId: user.CompanyId,
        companyName: user.CompanyName,
        depotId: user.DepotId,
        depotName: user.DepotName,
        zoneId: user.ZoneId,
        zoneName: user.ZoneName,
        phoneNumber: user.PhoneNumber,
        address: user.Address,
        employeeId: user.EmployeeId,
        joiningDate: user.JoiningDate,
        reportingTo: user.ReportingTo,
        profileImage: user.ProfileImage,
        isActive: user.IsActive,
        lastLogin: user.LastLogin,
        permissions,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Get current user
router.get('/me', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const connection = await getConnection()
    const result = await connection
      .request()
      .input('userId', req.user?.id)
      .query(`
        SELECT u.*, c.Name as CompanyName, d.Name as DepotName, z.Name as ZoneName
        FROM Users u
        LEFT JOIN Companies c ON u.CompanyId = c.Id
        LEFT JOIN Depots d ON u.DepotId = d.Id
        LEFT JOIN Zones z ON u.ZoneId = z.Id
        WHERE u.Id = @userId AND u.IsActive = 1
      `)

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'User not found' })
    }

    const user = result.recordset[0]
    const permissions = getUserPermissions(user.Role)

    res.json({
      id: user.Id,
      username: user.Username,
      email: user.Email,
      firstName: user.FirstName,
      lastName: user.LastName,
      role: user.Role,
      companyId: user.CompanyId,
      companyName: user.CompanyName,
      depotId: user.DepotId,
      depotName: user.DepotName,
      zoneId: user.ZoneId,
      zoneName: user.ZoneName,
      phoneNumber: user.PhoneNumber,
      address: user.Address,
      employeeId: user.EmployeeId,
      joiningDate: user.JoiningDate,
      reportingTo: user.ReportingTo,
      profileImage: user.ProfileImage,
      isActive: user.IsActive,
      lastLogin: user.LastLogin,
      permissions,
    })
  } catch (error) {
    console.error('Get user error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Helper function to get user permissions based on role
function getUserPermissions(role: string): string[] {
  const permissions: { [key: string]: string[] } = {
    admin: [
      'manage_users',
      'manage_hierarchy',
      'view_all_data',
      'manage_system_settings',
      'view_reports',
      'manage_inventory',
      'manage_orders',
      'manage_distributors',
      'manage_promotions',
      'view_analytics',
    ],
    sales_manager: [
      'view_team_data',
      'manage_team_targets',
      'view_reports',
      'manage_distributors',
      'manage_promotions',
      'approve_orders',
      'view_analytics',
    ],
    sales_supervisor: [
      'view_zone_data',
      'manage_zone_targets',
      'view_zone_reports',
      'manage_routes',
      'approve_discounts',
    ],
    coordinator: [
      'view_depot_data',
      'manage_schedules',
      'coordinate_deliveries',
      'manage_inventory',
    ],
    sales_person: [
      'manage_customers',
      'create_orders',
      'record_visits',
      'view_own_data',
      'mobile_sales',
    ],
    merchandiser: [
      'manage_inventory',
      'update_stock',
      'manage_displays',
      'mobile_sales',
    ],
    cooler_technician: [
      'manage_equipment',
      'record_maintenance',
      'update_status',
    ],
  }

  return permissions[role] || []
}

export default router