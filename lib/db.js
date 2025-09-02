import { MongoClient } from 'mongodb'

let client
let db
let isConnecting = false

export async function connectToDatabase() {
  // If already connected, return existing database
  if (db) {
    return db
  }

  // If currently connecting, wait for connection
  if (isConnecting) {
    while (isConnecting) {
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    return db
  }

  try {
    isConnecting = true
    
    // Validate required environment variables
    if (!process.env.MONGO_URL) {
      throw new Error('MONGO_URL environment variable is required')
    }

    const mongoUrl = process.env.MONGO_URL
    const dbName = process.env.DB_NAME || 'ibardamom_db'
    
    console.log('Connecting to MongoDB...', {
      url: mongoUrl.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'), // Hide credentials in logs
      database: dbName
    })

    // Create MongoDB client with production-ready options
    client = new MongoClient(mongoUrl, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4, // Use IPv4, skip trying IPv6
      retryWrites: true,
      w: 'majority'
    })

    await client.connect()
    
    // Test the connection
    await client.db(dbName).admin().ping()
    
    db = client.db(dbName)
    console.log('Successfully connected to MongoDB')
    
    return db
  } catch (error) {
    console.error('MongoDB connection error:', error)
    client = null
    db = null
    throw new Error(`Database connection failed: ${error.message}`)
  } finally {
    isConnecting = false
  }
}

export async function closeDatabase() {
  if (client) {
    await client.close()
    client = null
    db = null
    console.log('MongoDB connection closed')
  }
}

// Helper function for graceful shutdown
export function setupGracefulShutdown() {
  process.on('SIGINT', async () => {
    console.log('Received SIGINT, closing MongoDB connection...')
    await closeDatabase()
    process.exit(0)
  })

  process.on('SIGTERM', async () => {
    console.log('Received SIGTERM, closing MongoDB connection...')
    await closeDatabase()
    process.exit(0)
  })
}