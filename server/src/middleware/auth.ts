import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { getConnection } from '../config/database'

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    email: string
    role: string
    companyId: string
    depotId?: string
    zoneId?: string
  }
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
      res.status(401).json({ message: 'Access token required' })
      return
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any
    
    // Verify user still exists and is active
    const connection = await getConnection()
    const result = await connection
      .request()
      .input('userId', decoded.id)
      .query(`
        SELECT Id, Email, Role, CompanyId, DepotId, ZoneId, IsActive
        FROM Users 
        WHERE Id = @userId AND IsActive = 1
      `)

    if (result.recordset.length === 0) {
      res.status(401).json({ message: 'Invalid token' })
      return
    }

    req.user = {
      id: result.recordset[0].Id,
      email: result.recordset[0].Email,
      role: result.recordset[0].Role,
      companyId: result.recordset[0].CompanyId,
      depotId: result.recordset[0].DepotId,
      zoneId: result.recordset[0].ZoneId,
    }

    next()
  } catch (error) {
    res.status(403).json({ message: 'Invalid token' })
  }
}

export const authorize = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' })
      return
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: 'Insufficient permissions' })
      return
    }

    next()
  }
}