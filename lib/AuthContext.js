'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Load token from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('ibardamom_token')
    const storedUser = localStorage.getItem('ibardamom_user')
    
    if (storedToken && storedUser) {
      try {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
        setIsAuthenticated(true)
        
        // Verify token is still valid
        verifyToken(storedToken)
      } catch (error) {
        console.error('Error loading stored auth data:', error)
        logout()
      }
    }
    
    setLoading(false)
  }, [])

  const verifyToken = async (tokenToVerify) => {
    try {
      const response = await fetch('/data-api/auth/profile', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${tokenToVerify}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Token verification failed')
      }

      const data = await response.json()
      if (data.success) {
        setUser(data.user)
        setIsAuthenticated(true)
      } else {
        logout()
      }
    } catch (error) {
      console.error('Token verification error:', error)
      logout()
    }
  }

  const register = async (userData) => {
    try {
      setLoading(true)
      const response = await fetch('/data-api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      })

      const data = await response.json()
      
      if (data.success) {
        setToken(data.token)
        setUser(data.user)
        setIsAuthenticated(true)
        
        // Store in localStorage
        localStorage.setItem('ibardamom_token', data.token)
        localStorage.setItem('ibardamom_user', JSON.stringify(data.user))
        
        return { success: true, message: data.message }
      } else {
        return { success: false, message: data.message }
      }
    } catch (error) {
      console.error('Registration error:', error)
      return { success: false, message: 'Error de conexión. Inténtalo de nuevo.' }
    } finally {
      setLoading(false)
    }
  }

  const login = async (credentials) => {
    try {
      setLoading(true)
      const response = await fetch('/data-api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      })

      const data = await response.json()
      
      if (data.success) {
        setToken(data.token)
        setUser(data.user)
        setIsAuthenticated(true)
        
        // Store in localStorage
        localStorage.setItem('ibardamom_token', data.token)
        localStorage.setItem('ibardamom_user', JSON.stringify(data.user))
        
        return { success: true, message: data.message }
      } else {
        return { success: false, message: data.message }
      }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, message: 'Error de conexión. Inténtalo de nuevo.' }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('ibardamom_token')
    localStorage.removeItem('ibardamom_user')
  }

  const updateProfile = async (profileData) => {
    try {
      setLoading(true)
      const response = await fetch('/data-api/auth/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      })

      const data = await response.json()
      
      if (data.success) {
        setUser(data.user)
        localStorage.setItem('ibardamom_user', JSON.stringify(data.user))
        return { success: true, message: data.message }
      } else {
        return { success: false, message: data.message }
      }
    } catch (error) {
      console.error('Profile update error:', error)
      return { success: false, message: 'Error al actualizar perfil. Inténtalo de nuevo.' }
    } finally {
      setLoading(false)
    }
  }

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    register,
    login,
    logout,
    updateProfile,
    verifyToken
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}