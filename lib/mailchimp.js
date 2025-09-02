// Mailchimp configuration - Using fallback logging if not configured
// This file provides fallback functionality when Mailchimp is not configured

const mailchimpConfig = {
  enabled: false,
  fallbackMode: true,
  reason: 'Mailchimp configuration replaced with SendGrid'
}

// Mock mailchimpTransactional object for compatibility
export const mailchimpTransactional = {
  messages: {
    send: async (messageData) => {
      console.log('📧 MAILCHIMP FALLBACK: Email would be sent via Mailchimp')
      console.log('📧 Message:', JSON.stringify(messageData, null, 2))
      
      // Return mock successful response for compatibility
      return [{
        id: `mock-${Date.now()}`,
        status: 'sent',
        email: messageData.message?.to?.[0]?.email || 'unknown@example.com'
      }]
    }
  }
}

// Mock addOrUpdateUser function for compatibility
export const addOrUpdateUser = async (userData) => {
  console.log('📧 MAILCHIMP FALLBACK: User would be added to Mailchimp')
  console.log('📧 User data:', userData)
  
  return {
    success: true,
    fallback: true,
    message: 'User registration logged (Mailchimp fallback mode)'
  }
}

export default {
  mailchimpTransactional,
  addOrUpdateUser,
  config: mailchimpConfig
}