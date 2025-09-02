'use client'

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X, Plus, Minus, ShoppingCart, Trash2 } from 'lucide-react'

export default function Cart({ 
  isOpen, 
  onClose, 
  cart = [], 
  onUpdateQuantity, 
  onRemoveItem, 
  onCheckout 
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
  };

  const calculateItemsCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  if (!mounted) return null;

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />
      
      {/* Cart Sidebar */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl transform transition-transform duration-300">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b bg-[#647863] text-white">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-5 w-5" />
              <h2 className="text-lg font-poppins font-bold">
                Mi Carrito ({calculateItemsCount()})
              </h2>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-4">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
                <p className="text-[#5C5C5C] font-nunito mb-2">Tu carrito está vacío</p>
                <p className="text-sm text-gray-400">Agrega algunos productos para empezar</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <Card key={item.id} className="border border-gray-200">
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        {/* Product Image */}
                        {item.images && item.images[0] && (
                          <img 
                            src={item.images[0]} 
                            alt={item.name}
                            className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                          />
                        )}
                        
                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-poppins font-semibold text-[#647863] text-sm mb-1 line-clamp-2">
                            {item.name}
                          </h3>
                          
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge 
                              variant="outline" 
                              className="border-[#E9A178] text-[#E9A178] text-xs"
                            >
                              {item.productType === 'digital' ? 'Digital' : 'Físico'}
                            </Badge>
                            <span className="text-lg font-bold text-[#647863]">
                              ${item.price}
                            </span>
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onUpdateQuantity(item.id, Math.max(0, item.quantity - 1))}
                                className="h-8 w-8 p-0 rounded-full"
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              
                              <span className="font-medium text-[#5C5C5C] min-w-[2rem] text-center">
                                {item.quantity}
                              </span>
                              
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                                className="h-8 w-8 p-0 rounded-full"
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onRemoveItem(item.id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0 rounded-full"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>

                          {/* Item Total */}
                          <div className="mt-2 text-right">
                            <span className="text-sm text-[#5C5C5C]">Subtotal: </span>
                            <span className="font-bold text-[#647863]">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Footer with Total and Checkout */}
          {cart.length > 0 && (
            <div className="border-t bg-[#F8F5F1] p-4 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-poppins font-semibold text-[#647863]">
                  Total:
                </span>
                <span className="text-2xl font-poppins font-bold text-[#647863]">
                  ${calculateTotal()} USD
                </span>
              </div>
              
              <div className="space-y-2">
                <Button 
                  onClick={onCheckout}
                  className="w-full bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full"
                  size="lg"
                >
                  Proceder al Pago
                </Button>
                
                <Button 
                  onClick={onClose}
                  variant="outline"
                  className="w-full border-[#E9A178] text-[#E9A178] hover:bg-[#E9A178] hover:text-white rounded-full"
                  size="lg"
                >
                  Seguir Comprando
                </Button>
              </div>
              
              <p className="text-xs text-[#5C5C5C] text-center">
                Los productos digitales se descargan inmediatamente tras el pago
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}