'use client'

import { useState, useEffect } from 'react'

export const useShopifyMode = () => {
  const [isShopifyMode, setIsShopifyMode] = useState(true) // Default to Shopify mode
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Initialize from localStorage
    const initializeMode = () => {
      if (typeof window !== 'undefined') {
        const savedMode = localStorage.getItem('ibardamom_shopify_mode')
        console.log('🔍 Initializing Shopify mode from localStorage:', savedMode)
        // If no saved preference, default to Shopify mode (true)
        const isShopify = savedMode !== null ? savedMode === 'true' : true
        setIsShopifyMode(isShopify)
        console.log('🔧 Shopify mode set to:', isShopify)
      }
      setLoading(false)
    }

    initializeMode()

    // Listen for changes from Admin Panel
    const handleModeChange = (event) => {
      console.log('📢 Shopify mode changed via event:', event.detail.isShopifyMode)
      setIsShopifyMode(event.detail.isShopifyMode)
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('shopifyModeChanged', handleModeChange)

      // Also listen for storage changes in case user opens multiple tabs
      const handleStorageChange = (e) => {
        if (e.key === 'ibardamom_shopify_mode') {
          console.log('💾 Storage changed for Shopify mode:', e.newValue)
          // If no saved preference, default to Shopify mode (true)
          setIsShopifyMode(e.newValue !== null ? e.newValue === 'true' : true)
        }
      }

      window.addEventListener('storage', handleStorageChange)

      return () => {
        window.removeEventListener('shopifyModeChanged', handleModeChange)
        window.removeEventListener('storage', handleStorageChange)
      }
    }
  }, [])

  console.log('🚀 useShopifyMode hook - current state:', { isShopifyMode, loading })
  
  return { isShopifyMode, loading }
}

export default useShopifyMode