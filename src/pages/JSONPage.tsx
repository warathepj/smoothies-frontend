import React from 'react'
import { useOrder } from '@/contexts/OrderContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SellDebugView } from '@/components/SellDebugView'

const JSONPage = () => {
  const { orders, currentOrder, paymentConfirmation, orderStats } = useOrder()

  const formatDataForDisplay = () => {
    // Debug logging to identify the issue
    console.log('🐛 DEBUG: typeof JSON:', typeof JSON);
    console.log('🐛 DEBUG: JSON object:', JSON);
    console.log('🐛 DEBUG: typeof JSON.stringify:', typeof JSON.stringify);
    console.log('🐛 DEBUG: global.JSON:', globalThis?.JSON);
    
    const data = {
      // Current order information
      currentOrder: currentOrder,
      
      // Payment confirmation
      paymentConfirmation: paymentConfirmation,
      
      // All orders
      orders: orders,
      
      // Order statistics
      orderStats: orderStats,
      
      // Timestamp
      timestamp: new Date().toISOString()
    }
    
    // Try using globalThis.JSON to avoid naming conflicts
    try {
      return globalThis.JSON.stringify(data, null, 2);
    } catch (error) {
      console.error('🐛 DEBUG: Error with globalThis.JSON.stringify:', error);
      // Fallback to window.JSON if available
      if (typeof window !== 'undefined' && window.JSON) {
        return window.JSON.stringify(data, null, 2);
      }
      throw error;
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <SellDebugView />
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>📊 Order Data (JSON)</span>
            {paymentConfirmation.lastConfirmedOrder && (
              <Badge variant="default" className="bg-green-100 text-green-800">
                ออเดอร์ล่าสุด: #{paymentConfirmation.lastConfirmedOrder.id}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <h3 className="font-semibold mb-2">ข้อมูลจาก Context:</h3>
              <div className="text-sm space-y-1">
                <p><strong>Orders:</strong> {orders.length} รายการ</p>
                <p><strong>Current Order:</strong> {currentOrder ? `#${currentOrder.id}` : 'ไม่มี'}</p>
                <p><strong>Last Confirmed:</strong> {paymentConfirmation.lastConfirmedOrder ? `#${paymentConfirmation.lastConfirmedOrder.id}` : 'ไม่มี'}</p>
                <p><strong>Processing:</strong> {paymentConfirmation.isProcessing ? 'กำลังดำเนินการ' : 'ไม่มี'}</p>
              </div>
            </div>
            
            <div className="bg-gray-100 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">JSON Data:</h3>
              <pre className="text-xs bg-white p-3 rounded border overflow-auto max-h-96">
                {formatDataForDisplay()}
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default JSONPage