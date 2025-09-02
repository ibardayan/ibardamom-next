'use client'

import { useState, useEffect } from 'react';
import { PayPalButtons } from '@paypal/react-paypal-js';

export default function PayPalButton({ 
  items = [], 
  shipping = 0, 
  onSuccess, 
  onError, 
  onCancel,
  disabled = false 
}) {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  // Reset processing state if items change
  useEffect(() => {
    setProcessing(false);
    setError(null);
  }, [items]);

  const createOrder = async () => {
    console.log('🔵 PayPal createOrder called');
    
    if (processing || disabled || !items || items.length === 0) {
      console.log('❌ PayPal createOrder blocked:', { processing, disabled, itemsLength: items?.length });
      return Promise.reject(new Error('Cannot create order at this time'));
    }

    setProcessing(true);
    setError(null);
    
    try {
      console.log('🔵 Starting PayPal order creation with items:', items);
      
      const requestBody = {
        items: items,
        shipping: shipping || 0,
      };
      
      console.log('🔵 PayPal request body:', JSON.stringify(requestBody, null, 2));
      
      const response = await fetch('/data-api/paypal/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      
      console.log('🔵 PayPal API response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const orderData = await response.json();
      console.log('🔵 PayPal order data received:', orderData);
      
      if (orderData && orderData.id) {
        console.log('✅ PayPal order created successfully! Order ID:', orderData.id);
        return orderData.id;
      } else {
        throw new Error('Invalid order response: ' + JSON.stringify(orderData));
      }
    } catch (error) {
      console.error('❌ PayPal createOrder error:', error);
      setProcessing(false);
      setError(error.message);
      
      // Call onError callback
      if (onError) {
        onError(error);
      }
      
      return Promise.reject(error);
    }
  };

  const onApprove = async (data) => {
    console.log('🔵 PayPal onApprove called with data:', data);
    
    try {
      const response = await fetch('/data-api/paypal/capture-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderID: data.orderID,
        }),
      });

      console.log('🔵 PayPal capture response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const orderData = await response.json();
      console.log('🔵 PayPal capture data:', orderData);

      if (orderData && (orderData.status === 'COMPLETED' || orderData.status === 'success')) {
        console.log('✅ PayPal payment completed successfully!');
        setProcessing(false);
        if (onSuccess) {
          onSuccess(orderData);
        }
      } else {
        throw new Error('Payment capture failed: ' + JSON.stringify(orderData));
      }
    } catch (error) {
      console.error('❌ PayPal capture error:', error);
      setProcessing(false);
      setError(error.message);
      if (onError) {
        onError(error);
      }
    }
  };

  const onErrorHandler = (error) => {
    console.error('❌ PayPal SDK error:', error);
    setProcessing(false);
    setError(error?.message || 'PayPal error occurred');
    if (onError) {
      onError(error);
    }
  };

  const onCancelHandler = (data) => {
    console.log('🔸 PayPal payment cancelled by user:', data);
    setProcessing(false);
    setError(null);
    if (onCancel) {
      onCancel(data);
    }
  };

  if (error) {
    return (
      <div className="w-full p-4 border border-red-200 rounded-lg bg-red-50">
        <p className="text-red-600 text-sm mb-3">
          Error con PayPal: {error}
        </p>
        <button
          onClick={() => {
            setError(null);
            setProcessing(false);
          }}
          className="text-sm bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded"
        >
          Intentar de nuevo
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      {processing && (
        <div className="mb-4 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#647863] mx-auto mb-2"></div>
          <p className="text-sm text-[#5C5C5C]">Procesando con PayPal...</p>
        </div>
      )}
      
      <PayPalButtons
        style={{
          layout: 'vertical',
          color: 'blue',
          shape: 'rect',
          label: 'pay',
          height: 50,
        }}
        createOrder={createOrder}
        onApprove={onApprove}
        onError={onErrorHandler}
        onCancel={onCancelHandler}
        disabled={processing || disabled}
        forceReRender={[items, shipping]} // Force re-render when items change
      />
    </div>
  );
}