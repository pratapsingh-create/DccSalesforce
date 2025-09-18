import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import { createServer } from 'http'
import { Server } from 'socket.io'
import winston from 'winston'

// Import routes
import authRoutes from './routes/auth'
import dashboardRoutes from './routes/dashboard'
// import salesRoutes from './routes/sales'
// import ordersRoutes from './routes/orders'
// import inventoryRoutes from './routes/inventory'
// import distributorsRoutes from './routes/distributors'
// import reportsRoutes from './routes/reports'
// import notificationsRoutes from './routes/notifications'
// import usersRoutes from './routes/users'
// import auditRoutes from './routes/audit'
import hierarchyRoutes from './routes/hierarchy'

// Import middleware
import { authenticateToken } from './middleware/auth'
import { errorHandler } from './middleware/errorHandler'
import { requestLogger } from './middleware/requestLogger'

dotenv.config()

const app = express()
const server = createServer(app)
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ["GET", "POST"]
  }
})

// Logger configuration
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'dcc-salesforce-api' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
})

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }))
}

// Rate limiting (enabled only in production)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
})

// Middleware
app.use(helmet())
app.use(cors({
  origin: '*',
  credentials: true
}))
if (process.env.NODE_ENV === 'production') {
  app.use(limiter)
}
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(requestLogger)

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  })
})

// Public routes
app.use('/api/auth', authRoutes)

// Protected routes
app.use('/api/dashboard', authenticateToken, dashboardRoutes)
// app.use('/api/sales', authenticateToken, salesRoutes)
// app.use('/api/orders', authenticateToken, ordersRoutes)
// app.use('/api/inventory', authenticateToken, inventoryRoutes)
// app.use('/api/distributors', authenticateToken, distributorsRoutes)
// app.use('/api/reports', authenticateToken, reportsRoutes)
// app.use('/api/notifications', authenticateToken, notificationsRoutes)
// app.use('/api/users', authenticateToken, usersRoutes)
// app.use('/api/audit', authenticateToken, auditRoutes)
app.use('/api/hierarchy', authenticateToken, hierarchyRoutes)

// Socket.IO connection handling
io.on('connection', (socket) => {
  logger.info(`User connected: ${socket.id}`)
  
  socket.on('join_room', (userId) => {
    socket.join(`user_${userId}`)
    logger.info(`User ${userId} joined room`)
  })
  
  socket.on('disconnect', () => {
    logger.info(`User disconnected: ${socket.id}`)
  })
})

// Make io available to routes
app.set('io', io)

// Error handling
app.use(errorHandler)

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

const PORT = process.env.PORT || 4000

server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`)
  console.log(`🚀 DCC SalesForce API Server running on port ${PORT}`)
  console.log(`📊 Health check: http://localhost:${PORT}/health`)
})