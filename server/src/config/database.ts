import sql from 'mssql'
import dotenv from 'dotenv'

dotenv.config()

const config: sql.config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'YourPassword123',
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'DCC_SalesForce',
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_TRUST_CERT === 'true' || true,
    enableArithAbort: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
}

let pool: sql.ConnectionPool | null = null

export const getConnection = async (): Promise<sql.ConnectionPool> => {
  if (!pool) {
    pool = new sql.ConnectionPool(config)
    await pool.connect()
    console.log('✅ Connected to MSSQL Database')
  }
  return pool
}

export const closeConnection = async (): Promise<void> => {
  if (pool) {
    await pool.close()
    pool = null
    console.log('❌ Disconnected from MSSQL Database')
  }
}

// Initialize database tables
export const initializeDatabase = async (): Promise<void> => {
  try {
    const connection = await getConnection()
    
    // Create tables if they don't exist
    const createTablesQuery = `
      -- Companies table
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Companies' AND xtype='U')
      CREATE TABLE Companies (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        Name NVARCHAR(255) NOT NULL,
        Code NVARCHAR(50) UNIQUE NOT NULL,
        Address NVARCHAR(500),
        City NVARCHAR(100),
        State NVARCHAR(100),
        Country NVARCHAR(100),
        ZipCode NVARCHAR(20),
        PhoneNumber NVARCHAR(20),
        Email NVARCHAR(255),
        Website NVARCHAR(255),
        Logo NVARCHAR(500),
        IsActive BIT DEFAULT 1,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        UpdatedAt DATETIME2 DEFAULT GETDATE()
      );

      -- Depots table
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Depots' AND xtype='U')
      CREATE TABLE Depots (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        CompanyId UNIQUEIDENTIFIER NOT NULL,
        Name NVARCHAR(255) NOT NULL,
        Code NVARCHAR(50) NOT NULL,
        Address NVARCHAR(500),
        City NVARCHAR(100),
        State NVARCHAR(100),
        ZipCode NVARCHAR(20),
        PhoneNumber NVARCHAR(20),
        Email NVARCHAR(255),
        ManagerId UNIQUEIDENTIFIER,
        SupervisorId UNIQUEIDENTIFIER,
        CoordinatorId UNIQUEIDENTIFIER,
        Latitude DECIMAL(10, 8),
        Longitude DECIMAL(11, 8),
        IsActive BIT DEFAULT 1,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        UpdatedAt DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (CompanyId) REFERENCES Companies(Id)
      );

      -- Zones table
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Zones' AND xtype='U')
      CREATE TABLE Zones (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        DepotId UNIQUEIDENTIFIER NOT NULL,
        Name NVARCHAR(255) NOT NULL,
        Code NVARCHAR(50) NOT NULL,
        Description NVARCHAR(500),
        SupervisorId UNIQUEIDENTIFIER,
        IsActive BIT DEFAULT 1,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        UpdatedAt DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (DepotId) REFERENCES Depots(Id)
      );

      -- Routes table
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Routes' AND xtype='U')
      CREATE TABLE Routes (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        ZoneId UNIQUEIDENTIFIER NOT NULL,
        DepotId UNIQUEIDENTIFIER NOT NULL,
        Name NVARCHAR(255) NOT NULL,
        Code NVARCHAR(50) NOT NULL,
        Description NVARCHAR(500),
        SalesPersonId UNIQUEIDENTIFIER,
        StartLocation NVARCHAR(255),
        EndLocation NVARCHAR(255),
        EstimatedDistance DECIMAL(10, 2),
        EstimatedTime INT,
        IsActive BIT DEFAULT 1,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        UpdatedAt DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (ZoneId) REFERENCES Zones(Id),
        FOREIGN KEY (DepotId) REFERENCES Depots(Id)
      );

      -- Users table
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Users' AND xtype='U')
      CREATE TABLE Users (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        Username NVARCHAR(100) UNIQUE NOT NULL,
        Email NVARCHAR(255) UNIQUE NOT NULL,
        PasswordHash NVARCHAR(255) NOT NULL,
        FirstName NVARCHAR(100) NOT NULL,
        LastName NVARCHAR(100) NOT NULL,
        Role NVARCHAR(50) NOT NULL CHECK (Role IN ('admin', 'sales_manager', 'sales_supervisor', 'coordinator', 'sales_person', 'merchandiser', 'cooler_technician')),
        CompanyId UNIQUEIDENTIFIER NOT NULL,
        DepotId UNIQUEIDENTIFIER,
        ZoneId UNIQUEIDENTIFIER,
        PhoneNumber NVARCHAR(20),
        Address NVARCHAR(500),
        EmployeeId NVARCHAR(50),
        JoiningDate DATE,
        ReportingTo UNIQUEIDENTIFIER,
        ProfileImage NVARCHAR(500),
        IsActive BIT DEFAULT 1,
        LastLogin DATETIME2,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        UpdatedAt DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (CompanyId) REFERENCES Companies(Id),
        FOREIGN KEY (DepotId) REFERENCES Depots(Id),
        FOREIGN KEY (ZoneId) REFERENCES Zones(Id),
        FOREIGN KEY (ReportingTo) REFERENCES Users(Id)
      );

      -- Products table
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Products' AND xtype='U')
      CREATE TABLE Products (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        Name NVARCHAR(255) NOT NULL,
        Code NVARCHAR(100) UNIQUE NOT NULL,
        Description NVARCHAR(1000),
        Category NVARCHAR(100),
        Brand NVARCHAR(100),
        UnitOfMeasure NVARCHAR(50),
        BasePrice DECIMAL(18, 2),
        TaxRate DECIMAL(5, 2),
        IsActive BIT DEFAULT 1,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        UpdatedAt DATETIME2 DEFAULT GETDATE()
      );

      -- Customers table
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Customers' AND xtype='U')
      CREATE TABLE Customers (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        Name NVARCHAR(255) NOT NULL,
        Code NVARCHAR(100) UNIQUE NOT NULL,
        Type NVARCHAR(50) CHECK (Type IN ('distributor', 'retailer', 'wholesaler')),
        ContactPerson NVARCHAR(255),
        PhoneNumber NVARCHAR(20),
        Email NVARCHAR(255),
        Address NVARCHAR(500),
        City NVARCHAR(100),
        State NVARCHAR(100),
        ZipCode NVARCHAR(20),
        Latitude DECIMAL(10, 8),
        Longitude DECIMAL(11, 8),
        CreditLimit DECIMAL(18, 2),
        OutstandingAmount DECIMAL(18, 2) DEFAULT 0,
        RouteId UNIQUEIDENTIFIER,
        SalesPersonId UNIQUEIDENTIFIER,
        IsActive BIT DEFAULT 1,
        LastVisitDate DATETIME2,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        UpdatedAt DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (RouteId) REFERENCES Routes(Id),
        FOREIGN KEY (SalesPersonId) REFERENCES Users(Id)
      );

      -- Insert sample data
      IF NOT EXISTS (SELECT * FROM Companies)
      BEGIN
        INSERT INTO Companies (Name, Code, Address, City, State, Country, PhoneNumber, Email)
        VALUES ('DCC Distribution Company', 'DCC001', '123 Business Street', 'New York', 'NY', 'USA', '+1-555-0123', 'info@dcc.com');
      END

      IF NOT EXISTS (SELECT * FROM Users)
      BEGIN
        DECLARE @CompanyId UNIQUEIDENTIFIER = (SELECT TOP 1 Id FROM Companies);
        
        INSERT INTO Users (Username, Email, PasswordHash, FirstName, LastName, Role, CompanyId, EmployeeId, JoiningDate)
        VALUES 
        ('admin', 'admin@dcc.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', 'admin', @CompanyId, 'EMP001', GETDATE()),
        ('manager', 'manager@dcc.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sales', 'Manager', 'sales_manager', @CompanyId, 'EMP002', GETDATE()),
        ('sales', 'sales@dcc.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John', 'Doe', 'sales_person', @CompanyId, 'EMP003', GETDATE());
      END
    `
    
    await connection.request().query(createTablesQuery)
    console.log('✅ Database tables initialized successfully')
    
  } catch (error) {
    console.error('❌ Error initializing database:', error)
    throw error
  }
}

export default { getConnection, closeConnection, initializeDatabase }