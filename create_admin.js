const { MongoClient } = require('mongodb')
const bcrypt = require('bcryptjs')
const { v4: uuidv4 } = require('uuid')

async function createAdmin() {
  const client = new MongoClient(process.env.MONGO_URL || 'mongodb://localhost:27017')
  
  try {
    await client.connect()
    const db = client.db('ibardamom_db')
    
    // Hash password
    const password = 'admin123'
    const hashedPassword = await bcrypt.hash(password, 12)
    
    // Create admin user
    const adminUser = {
      id: uuidv4(),
      name: 'Administrador @ibardamom',
      email: 'ibardamom@gmail.com',
      password: hashedPassword,
      role: 'admin',
      profilePicture: null,
      phone: null,
      address: {
        street: null,
        city: null,
        state: null,
        zipCode: null,
        country: null
      },
      preferences: {
        newsletter: true,
        emailNotifications: true
      },
      favoriteRecipes: [],
      weeklyPlans: [],
      orderHistory: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      lastLoginAt: null,
      isActive: true
    }
    
    // Check if admin already exists
    const existingAdmin = await db.collection('users').findOne({ email: 'ibardamom@gmail.com' })
    
    if (existingAdmin) {
      console.log('❌ Admin user already exists!')
      console.log('Email: ibardamom@gmail.com')
      console.log('Password: admin123')
    } else {
      await db.collection('users').insertOne(adminUser)
      console.log('✅ Admin user created successfully!')
      console.log('Email: ibardamom@gmail.com')
      console.log('Password: admin123')
      console.log('Role: admin')
    }
    
  } catch (error) {
    console.error('Error creating admin user:', error)
  } finally {
    await client.close()
  }
}

createAdmin()