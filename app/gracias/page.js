'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, Clock, Copy, Check, Download, Home, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

function GraciasContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [orderDetails, setOrderDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copiedField, setCopiedField] = useState('')

  useEffect(() => {
    loadOrderDetails()
  }, [])

  const loadOrderDetails = () => {
    try {
      const orderId = searchParams.get('order_id')
      const status = searchParams.get('status') // 'paid' or 'pending'  
      const method = searchParams.get('method') // 'paypal', 'yappy', 'transfer'
      
      if (!orderId) {
        router.push('/')
        return
      }

      setOrderDetails({
        orderNumber: orderId,
        status: status || 'paid',
        paymentMethod: method || 'paypal',
        date: new Date().toLocaleDateString('es-ES', {
          year: 'numeric',
          month: 'long', 
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        // Banking details for transfer method
        bankDetails: {
          bank: 'Banco General',
          holder: 'INGRITH MARISABEL BARDAYAN ROJAS',
          accountType: 'Ahorros',
          accountNumber: '0472975551600'
        },
        // Yappy details
        yappyNumber: '6676-1798',
        yappyHolder: 'Ingrith Marisabel Bardayan Rojas'
      })
      
    } catch (error) {
      console.error('Error loading order details:', error)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      toast.success('Copiado al portapapeles')
      setTimeout(() => setCopiedField(''), 2000)
    } catch (error) {
      console.error('Error copying to clipboard:', error)
      toast.error('Error al copiar')
    }
  }

  const getStatusMessage = () => {
    if (!orderDetails) return ''
    
    switch (orderDetails.status) {
      case 'paid':
        return {
          title: 'Pago confirmado',
          message: 'Tu pedido ha sido procesado exitosamente',
          icon: <CheckCircle className="h-16 w-16 text-green-500" />,
          bgColor: 'bg-green-50',
          textColor: 'text-green-600'
        }
      case 'pending':
        return {
          title: 'A la espera de pago',
          message: 'Confirmaremos tu pedido tan pronto se verifique el pago',
          icon: <Clock className="h-16 w-16 text-yellow-500" />,
          bgColor: 'bg-yellow-50', 
          textColor: 'text-yellow-600'
        }
      default:
        return {
          title: 'Pedido recibido',
          message: 'Procesaremos tu pedido pronto',
          icon: <CheckCircle className="h-16 w-16 text-blue-500" />,
          bgColor: 'bg-blue-50',
          textColor: 'text-blue-600'
        }
    }
  }

  const getPaymentMethodName = () => {
    switch (orderDetails?.paymentMethod) {
      case 'paypal': return 'PayPal'
      case 'yappy': return 'Yappy'
      case 'transfer': return 'Transferencia bancaria'
      default: return 'Pago online'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto mb-4"></div>
          <p className="text-[#5C5C5C] font-nunito">Cargando detalles del pedido...</p>
        </div>
      </div>
    )
  }

  if (!orderDetails) {
    return (
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-poppins font-bold text-[#647863] mb-4">
            Pedido no encontrado
          </h1>
          <p className="text-[#5C5C5C] font-nunito mb-8">
            No se encontraron detalles del pedido
          </p>
          <Link href="/">
            <Button className="bg-[#647863] hover:bg-[#647863]/90 text-white font-poppins">
              Volver al inicio
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const statusInfo = getStatusMessage()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
              <img 
                src="https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/c8icyhos_ChatGPT%20Image%2016%20ago%202025%2C%2015_43_07.png" 
                alt="Creciendo Juntos - @ibardamom"
                className="h-12 w-12 object-contain"
              />
            </Link>
            <div className="text-center">
              <h1 className="text-xl font-poppins font-semibold text-[#647863]">
                {statusInfo.title}
              </h1>
            </div>
            <div className="w-16"></div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Status Card */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className={`text-center ${statusInfo.bgColor} rounded-2xl p-8 mb-6`}>
              <div className="flex justify-center mb-4">
                {statusInfo.icon}
              </div>
              <h2 className={`text-2xl font-poppins font-bold ${statusInfo.textColor} mb-2`}>
                {statusInfo.title}
              </h2>
              <p className={`${statusInfo.textColor} font-nunito`}>
                {statusInfo.message}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-gray-600 font-nunito">Número de pedido:</p>
                <p className="font-poppins font-semibold text-[#647863]">{orderDetails.orderNumber}</p>
              </div>
              <div>
                <p className="text-gray-600 font-nunito">Fecha:</p>
                <p className="font-poppins font-semibold">{orderDetails.date}</p>
              </div>
              <div>
                <p className="text-gray-600 font-nunito">Método de pago:</p>
                <p className="font-poppins font-semibold">{getPaymentMethodName()}</p>
              </div>
              <div>
                <p className="text-gray-600 font-nunito">Estado:</p>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                  orderDetails.status === 'paid' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                } font-nunito`}>
                  {orderDetails.status === 'paid' ? 'Pagado' : 'Pendiente de pago'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Instructions for Pending Orders */}
        {orderDetails.status === 'pending' && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-lg font-poppins font-semibold text-[#647863]">
                Instrucciones de pago
              </CardTitle>
            </CardHeader>
            <CardContent>
              {orderDetails.paymentMethod === 'yappy' && (
                <div className="space-y-4">
                  <p className="text-[#5C5C5C] font-nunito">
                    Realiza tu pago a través de Yappy con los siguientes datos:
                  </p>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-nunito">
                        <strong>Yappy:</strong> {orderDetails.yappyNumber}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(orderDetails.yappyNumber, 'yappy')}
                        className="text-xs"
                      >
                        {copiedField === 'yappy' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {copiedField === 'yappy' ? 'Copiado' : 'Copiar'}
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 font-nunito">
                      Titular: {orderDetails.yappyHolder}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="font-nunito">
                        <strong>Referencia:</strong> {orderDetails.orderNumber}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(orderDetails.orderNumber, 'reference')}
                        className="text-xs"
                      >
                        {copiedField === 'reference' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {copiedField === 'reference' ? 'Copiado' : 'Copiar'}
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 font-nunito">
                    Envía el comprobante a <strong>hola@ibardamom.com</strong> para confirmar tu pago.
                  </p>
                </div>
              )}

              {orderDetails.paymentMethod === 'transfer' && (
                <div className="space-y-4">
                  <p className="text-[#5C5C5C] font-nunito">
                    Realiza tu transferencia bancaria con los siguientes datos:
                  </p>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-nunito">
                        <strong>Banco:</strong> {orderDetails.bankDetails.bank}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(orderDetails.bankDetails.bank, 'bank')}
                        className="text-xs"
                      >
                        {copiedField === 'bank' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-nunito">
                        <strong>Titular:</strong> {orderDetails.bankDetails.holder}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(orderDetails.bankDetails.holder, 'holder')}
                        className="text-xs"
                      >
                        {copiedField === 'holder' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-nunito">
                        <strong>Tipo:</strong> {orderDetails.bankDetails.accountType}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(orderDetails.bankDetails.accountType, 'type')}
                        className="text-xs"
                      >
                        {copiedField === 'type' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-nunito">
                        <strong>Cuenta:</strong> {orderDetails.bankDetails.accountNumber}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(orderDetails.bankDetails.accountNumber, 'account')}
                        className="text-xs"
                      >
                        {copiedField === 'account' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="font-nunito">
                        <strong>Referencia:</strong> {orderDetails.orderNumber}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(orderDetails.orderNumber, 'ref')}
                        className="text-xs"
                      >
                        {copiedField === 'ref' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 font-nunito">
                    Confirmaremos tu pedido tan pronto se confirme el pago. 
                    Puedes enviar el comprobante a <strong>hola@ibardamom.com</strong>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={() => router.push('/')}
            className="bg-[#647863] hover:bg-[#647863]/90 text-white font-poppins"
          >
            <Home className="mr-2 h-4 w-4" />
            Volver al inicio
          </Button>
          <Button
            onClick={() => router.push('/?section=tienda')}
            variant="outline"
            className="border-[#647863] text-[#647863] hover:bg-[#647863]/10 font-poppins"
          >
            <ShoppingBag className="mr-2 h-4 w-4" />
            Seguir comprando
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function GraciasPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto mb-4"></div>
          <p className="text-[#5C5C5C] font-nunito">Cargando...</p>
        </div>
      </div>
    }>
      <GraciasContent />
    </Suspense>
  )
}