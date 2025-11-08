import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { OrderItem, Order } from '@/types';
import { useOrder } from './OrderContext';

interface OrderItemContextType {
  orderItems: OrderItem[];
  currentOrderItems: OrderItem[];
  loading: boolean;
  error: string | null;
  
  // Order item management functions
  setOrderItems: (items: OrderItem[]) => void;
  setCurrentOrderItems: (items: OrderItem[]) => void;
  addOrderItem: (item: OrderItem) => void;
  updateOrderItem: (itemId: string, updates: Partial<OrderItem>) => void;
  removeOrderItem: (itemId: string) => void;
  clearOrderItems: () => void;
  clearCurrentOrderItems: () => void;
  
  // Utility functions
  getOrderItemById: (itemId: string) => OrderItem | undefined;
  getOrderItemsByOrderId: (orderId: string) => OrderItem[];
  calculateOrderTotal: (items: OrderItem[]) => number;
  formatOrderItemPrice: (price: number) => string;
  getOrderItemStatus: (item: OrderItem) => string;
}

const OrderItemContext = createContext<OrderItemContextType | undefined>(undefined);

export const useOrderItem = () => {
  const context = useContext(OrderItemContext);
  if (!context) {
    throw new Error('useOrderItem must be used within an OrderItemProvider');
  }
  return context;
};

export const useCurrentOrderItems = () => {
  const { currentOrderItems, setCurrentOrderItems, clearCurrentOrderItems } = useOrderItem();
  return { currentOrderItems, setCurrentOrderItems, clearCurrentOrderItems };
};

interface OrderItemProviderProps {
  children: ReactNode;
}

export const OrderItemProvider: React.FC<OrderItemProviderProps> = ({ children }) => {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [currentOrderItems, setCurrentOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { currentOrder, paymentConfirmation } = useOrder();

  // Update current order items when a new order is created
  useEffect(() => {
    if (paymentConfirmation.lastConfirmedOrder && paymentConfirmation.lastConfirmedOrder.items) {
      setCurrentOrderItems(paymentConfirmation.lastConfirmedOrder.items);
      // Also add to the general order items list
      setOrderItems(prev => [
        ...paymentConfirmation.lastConfirmedOrder.items,
        ...prev
      ]);
    }
  }, [paymentConfirmation.lastConfirmedOrder]);

  // Update current order items when current order changes
  useEffect(() => {
    if (currentOrder && currentOrder.items) {
      setCurrentOrderItems(currentOrder.items);
    }
  }, [currentOrder]);

  const addOrderItem = (item: OrderItem) => {
    setOrderItems(prev => [...prev, item]);
  };

  const updateOrderItem = (itemId: string, updates: Partial<OrderItem>) => {
    setOrderItems(prev => 
      prev.map(item => 
        item.id === itemId ? { ...item, ...updates } : item
      )
    );
    
    setCurrentOrderItems(prev => 
      prev.map(item => 
        item.id === itemId ? { ...item, ...updates } : item
      )
    );
  };

  const removeOrderItem = (itemId: string) => {
    setOrderItems(prev => prev.filter(item => item.id !== itemId));
    setCurrentOrderItems(prev => prev.filter(item => item.id !== itemId));
  };

  const clearOrderItems = () => {
    setOrderItems([]);
  };

  const clearCurrentOrderItems = () => {
    setCurrentOrderItems([]);
  };

  const getOrderItemById = (itemId: string): OrderItem | undefined => {
    return orderItems.find(item => item.id === itemId);
  };

  const getOrderItemsByOrderId = (orderId: string): OrderItem[] => {
    return orderItems.filter(item => item.orderId === orderId);
  };

  const calculateOrderTotal = (items: OrderItem[]): number => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const formatOrderItemPrice = (price: number): string => {
    return `฿${price.toFixed(2)}`;
  };

  const getOrderItemStatus = (item: OrderItem): string => {
    // This could be extended to include individual item status
    // For now, we'll return a default status
    return 'เตรียมแล้ว';
  };

  const value: OrderItemContextType = {
    orderItems,
    currentOrderItems,
    loading,
    error,
    setOrderItems,
    setCurrentOrderItems,
    addOrderItem,
    updateOrderItem,
    removeOrderItem,
    clearOrderItems,
    clearCurrentOrderItems,
    getOrderItemById,
    getOrderItemsByOrderId,
    calculateOrderTotal,
    formatOrderItemPrice,
    getOrderItemStatus
  };

  return (
    <OrderItemContext.Provider value={value}>
      {children}
    </OrderItemContext.Provider>
  );
};

// Helper hook to work with order items from an order
export const useOrderItemsFromOrder = (order: Order | null) => {
  const { setCurrentOrderItems, calculateOrderTotal, formatOrderItemPrice } = useOrderItem();
  
  React.useEffect(() => {
    if (order && order.items) {
      setCurrentOrderItems(order.items);
    } else {
      setCurrentOrderItems([]);
    }
  }, [order, setCurrentOrderItems]);
  
  const total = order ? calculateOrderTotal(order.items) : 0;
  
  return {
    items: order?.items || [],
    total,
    formatPrice: formatOrderItemPrice
  };
};