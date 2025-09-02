'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { X, Eye, EyeOff, User, Mail, Lock, Heart, UserPlus } from 'lucide-react'
import { useAuth } from '@/lib/AuthContext'

const AuthModal = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rememberMe: false
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const { login, register, loading } = useAuth()

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    setError('')
    setSuccess('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (isLogin) {
      const result = await login({
        email: formData.email,
        password: formData.password,
        rememberMe: formData.rememberMe
      })
      
      if (result.success) {
        setSuccess(result.message)
        setTimeout(() => {
          onClose()
          setFormData({
            name: '',
            email: '',
            password: '',
            confirmPassword: '',
            rememberMe: false
          })
        }, 1500)
      } else {
        setError(result.message)
      }
    } else {
      const result = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword
      })
      
      if (result.success) {
        setSuccess(result.message)
        setTimeout(() => {
          onClose()
          setFormData({
            name: '',
            email: '',
            password: '',
            confirmPassword: '',
            rememberMe: false
          })
        }, 1500)
      } else {
        setError(result.message)
      }
    }
  }

  const switchMode = () => {
    setIsLogin(!isLogin)
    setError('')
    setSuccess('')
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      rememberMe: false
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-4">
      <Card className="w-full max-w-md bg-white shadow-2xl">
        <CardHeader className="bg-[#647863] text-white">
          <div className="flex justify-between items-center">
            <CardTitle className="text-xl font-poppins font-bold flex items-center">
              {isLogin ? (
                <>
                  <User className="mr-2 h-6 w-6" />
                  Iniciar Sesión
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-6 w-6" />
                  Crear Cuenta
                </>
              )}
            </CardTitle>
            <Button 
              variant="ghost" 
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="p-6">
          <div className="text-center mb-6">
            <p className="text-sm text-[#5C5C5C] font-nunito">
              {isLogin 
                ? '¡Bienvenida de vuelta! Accede a tu planificador y recetas favoritas.'
                : 'Únete a @ibardamom y organiza la alimentación de tu bebé como una profesional.'
              }
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600 font-nunito">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-600 font-nunito flex items-center">
                <Heart className="mr-2 h-4 w-4 text-green-500" />
                {success}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-poppins font-semibold text-[#647863] mb-2">
                  Nombre completo
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#5C5C5C]" />
                  <Input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Tu nombre completo"
                    className="pl-10 border-[#647863]/30 focus:border-[#647863]"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-poppins font-semibold text-[#647863] mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#5C5C5C]" />
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="tu@email.com"
                  className="pl-10 border-[#647863]/30 focus:border-[#647863]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-poppins font-semibold text-[#647863] mb-2">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#5C5C5C]" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Mínimo 6 caracteres"
                  className="pl-10 pr-10 border-[#647863]/30 focus:border-[#647863]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#5C5C5C] hover:text-[#647863]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-poppins font-semibold text-[#647863] mb-2">
                  Confirmar contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#5C5C5C]" />
                  <Input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirma tu contraseña"
                    className="pl-10 pr-10 border-[#647863]/30 focus:border-[#647863]"
                    required={!isLogin}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#5C5C5C] hover:text-[#647863]"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {isLogin && (
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="rememberMe"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleInputChange}
                  className="rounded border-[#647863]/30 text-[#647863] focus:ring-[#647863]"
                />
                <label htmlFor="rememberMe" className="text-sm text-[#5C5C5C] font-nunito">
                  Recordarme por 30 días
                </label>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#647863] hover:bg-[#647863]/90 text-white font-poppins font-semibold py-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {isLogin ? 'Iniciando...' : 'Creando cuenta...'}
                </>
              ) : (
                isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'
              )}
            </Button>
          </form>

          <Separator className="my-6" />

          <div className="text-center">
            <p className="text-sm text-[#5C5C5C] font-nunito">
              {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
            </p>
            <Button
              variant="ghost"
              onClick={switchMode}
              className="text-[#647863] hover:bg-[#647863]/10 font-poppins font-semibold"
            >
              {isLogin ? 'Crear cuenta nueva' : 'Iniciar sesión'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AuthModal