import React from 'react';
import { PaymentJsonView } from './components/PaymentJsonView';
import { Order, OrderStatus } from './types';

// Sample order data for testing
const sampleOrder: Order = {
  id: 'test-order-123',
  status: OrderStatus.COMPLETED,
  total: 150,
  paymentAmount: 200,
  change: 50,
  timestamp: new Date('2025-11-02T09:30:00Z'),
  customerName: 'ทดสอบ ใจ',
  customerPhone: '0812345678',
  items: [
    {
      id: 'item-1',
      orderId: 'test-order-123',
      menuItemId: 'smoothie-1',
      quantity: 2,
      price: 45,
      menuItem: {
        id: 'smoothie-1',
        name: 'สมูทตี้เบอร์รี่',
        price: 45,
        image: '/placeholder.svg',
        description: 'สมูทตี้เบอร์รี่สด',
        category: 'fruit'
      }
    },
    {
      id: 'item-2',
      orderId: 'test-order-123',
      menuItemId: 'smoothie-2',
      quantity: 1,
      price: 60,
      menuItem: {
        id: 'smoothie-2',
        name: 'กรีนสมูทตี้',
        price: 60,
        image: '/placeholder.svg',
        description: 'กรีนสมูทตี้ออร์แกนิค',
        category: 'green'
      }
    }
  ]
};

// Test component to verify PaymentJsonView works correctly
export const TestPaymentJsonView = () => {
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>ทดสอบ PaymentJsonView Component</h1>
      <PaymentJsonView order={sampleOrder} />
    </div>
  );
};

// Test function to verify JSON structure
export const testJsonStructure = () => {
  const jsonData = {
    orderId: sampleOrder.id,
    timestamp: sampleOrder.timestamp,
    status: sampleOrder.status,
    customer: {
      name: sampleOrder.customerName,
      phone: sampleOrder.customerPhone
    },
    payment: {
      total: sampleOrder.total,
      paymentAmount: sampleOrder.paymentAmount,
      change: sampleOrder.change
    },
    items: sampleOrder.items.map(item => ({
      id: item.id,
      name: item.menuItem?.name || 'สินค้า',
      quantity: item.quantity,
      price: item.price,
      subtotal: item.price * item.quantity
    }))
  };

  console.log('Test JSON Structure:', JSON.stringify(jsonData, null, 2));
  return jsonData;
};

// Export for manual testing
export default TestPaymentJsonView;