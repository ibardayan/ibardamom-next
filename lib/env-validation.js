/**
 * Environment variable validation for production deployments
 */

export function validateEnvironment() {
  const errors = [];
  
  // Required environment variables
  const required = {
    'MONGO_URL': 'MongoDB connection string',
    'JWT_SECRET': 'JWT secret key for authentication',
    'NEXT_PUBLIC_BASE_URL': 'Base URL for the application'
  };
  
  // Check required variables
  for (const [varName, description] of Object.entries(required)) {
    if (!process.env[varName]) {
      errors.push(`Missing required environment variable: ${varName} (${description})`);
    }
  }
  
  // Validate MongoDB URL format
  if (process.env.MONGO_URL) {
    if (!process.env.MONGO_URL.startsWith('mongodb://') && !process.env.MONGO_URL.startsWith('mongodb+srv://')) {
      errors.push('MONGO_URL must start with mongodb:// or mongodb+srv://');
    }
  }
  
  // Validate JWT Secret strength
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    errors.push('JWT_SECRET should be at least 32 characters long for security');
  }
  
  // Optional but recommended variables
  const optional = {
    'SENDGRID_API_KEY': 'SendGrid API key for email functionality',
    'CLOUDINARY_API_KEY': 'Cloudinary API key for image management',
    'PAYPAL_CLIENT_SECRET': 'PayPal client secret for payment processing'
  };
  
  const warnings = [];
  for (const [varName, description] of Object.entries(optional)) {
    if (!process.env[varName]) {
      warnings.push(`Optional environment variable not set: ${varName} (${description})`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

export function logEnvironmentStatus() {
  const validation = validateEnvironment();
  
  if (validation.isValid) {
    console.log('✅ Environment validation passed');
    if (validation.warnings.length > 0) {
      console.log('⚠️  Warnings:');
      validation.warnings.forEach(warning => console.log(`   ${warning}`));
    }
  } else {
    console.error('❌ Environment validation failed');
    validation.errors.forEach(error => console.error(`   ${error}`));
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Environment validation failed. Check required environment variables.');
    }
  }
  
  return validation;
}