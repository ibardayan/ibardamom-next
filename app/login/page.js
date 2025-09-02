'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    
    if (!formData.email || !formData.password) {
      toast.error('Por favor completa todos los campos')
      return
    }

    setLoading(true)

    try {
      // Use the real authentication system
      const response = await fetch('/data-api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        // Store authentication data
        localStorage.setItem('ibardamom_token', data.token)
        localStorage.setItem('ibardamom_user', JSON.stringify(data.user))
        
        // Dispatch event for other components
        window.dispatchEvent(new CustomEvent('userLoggedIn', { 
          detail: { 
            user: data.user,
            token: data.token 
          } 
        }))
        
        toast.success('Sesión iniciada exitosamente. Redirigiendo...')
        
        // Check if user is admin and redirect appropriately
        if (data.user.role === 'admin') {
          // Admin user - redirect to home page (where they can access admin panel)
          setTimeout(() => {
            router.push('/')
          }, 1500)
        } else {
          // Regular user - redirect back to previous page
          setTimeout(() => {
            router.back()
          }, 1500)
        }
        
      } else {
        toast.error(data.error || 'Credenciales inválidas')
      }
      
    } catch (error) {
      console.error('Login error:', error)
      toast.error('Error de conexión. Inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button 
              variant="ghost" 
              onClick={() => router.back()}
              className="text-gray-600"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Button>
            <Link href="/" className="flex items-center hover:opacity-80 transition-opacity">
              <img 
                src="https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/c8icyhos_ChatGPT%20Image%2016%20ago%202025%2C%2015_43_07.png" 
                alt="Creciendo Juntos - @ibardamom"
                className="h-12 w-12 object-contain"
              />
            </Link>
            <div className="w-20"></div>
          </div>
        </div>
      </nav>

      {/* Login Form */}
      <div className="max-w-md mx-auto px-4 py-16">
        <Card>
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-poppins font-bold text-[#647863]">
              Iniciar sesión
            </CardTitle>
            <p className="text-gray-600 font-nunito">
              Accede a tu cuenta de @ibardamom
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-[#647863] mb-2 font-nunito">
                  Email
                </label>
                <Input
                  type="email"
                  placeholder="tu@email.com"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full font-nunito"
                  required
                />
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium text-[#647863] mb-2 font-nunito">
                  Contraseña
                </label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Tu contraseña"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className="w-full pr-10 font-nunito"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-[#647863]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#647863] hover:bg-[#647863]/90 text-white font-poppins py-3"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Iniciando sesión...
                  </div>
                ) : (
                  'Iniciar sesión'
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center">
              <div className="flex-1 border-t border-gray-300"></div>
              <span className="px-4 text-sm text-gray-500 font-nunito">o</span>
              <div className="flex-1 border-t border-gray-300"></div>
            </div>

            {/* Guest Checkout */}
            <div className="text-center space-y-4">
              <p className="text-sm text-gray-600 font-nunito">
                ¿No tienes cuenta?
              </p>
              <Button
                variant="outline"
                onClick={() => router.back()}
                className="w-full border-[#647863] text-[#647863] hover:bg-[#647863]/10 font-poppins"
              >
                Continuar como invitado
              </Button>
            </div>

            {/* Links */}
            <div className="mt-6 text-center space-y-2">
              <Link 
                href="/registro" 
                className="block text-sm text-[#647863] hover:underline font-nunito"
              >
                ¿No tienes cuenta? Regístrate aquí
              </Link>
              <Link 
                href="/recuperar-password" 
                className="block text-sm text-gray-500 hover:text-[#647863] hover:underline font-nunito"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Additional Info */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500 font-nunito">
            Al iniciar sesión, aceptas nuestros{' '}
            <Link href="/terminos" className="text-[#647863] hover:underline">
              términos y condiciones
            </Link>{' '}
            y{' '}
            <Link href="/privacidad" className="text-[#647863] hover:underline">
              política de privacidad
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}