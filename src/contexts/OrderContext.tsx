import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, OrderItem, CartItem } from '@/types';
import { orderApi } from '@/services/orderApi';

interface OrderContextType {
  orders: Order[];
  currentOrder: Order | null;
  loading: boolean;
  error: string | null;
  orderStats: {
    totalOrders: number;
    totalRevenue: number;
    todayOrders: number;
    todayRevenue: number;
  } | null;
  paymentConfirmation: {
    isProcessing: boolean;
    lastConfirmedOrder: Order | null;
    error: string | null;
  };
  
  // Order management functions
  fetchOrders: (filters?: {
    startDate?: Date;
    endDate?: Date;
    customerName?: string;
  }) => Promise<void>;
  createOrder: (orderData: {
    items: CartItem[];
    total: number;
    paymentAmount: number;
    change: number;
    customerName?: string;
    customerPhone?: string;
  }) => Promise<Order>;
  createOrderLocal: (orderData: {
    items: CartItem[];
    total: number;
    paymentAmount: number;
    change: number;
    customerName?: string;
    customerPhone?: string;
  }) => Order; // New function for local state only
  updateCustomerInfo: (orderId: string, customerInfo: {
    customerName?: string;
    customerPhone?: string
  }) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  getOrderById: (orderId: string) => Promise<Order>;
  
  // Utility functions
  refreshOrders: () => Promise<void>;
  fetchOrderStats: () => Promise<void>;
  getTodayOrders: () => Promise<Order[]>;
  setCurrentOrder: (order: Order | null) => void;
  clearCurrentOrder: () => void;
  clearPaymentConfirmation: () => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const useOrder = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
};

export const useCurrentOrder = () => {
  const { currentOrder, setCurrentOrder, clearCurrentOrder } = useOrder();
  return { currentOrder, setCurrentOrder, clearCurrentOrder };
};

interface OrderProviderProps {
  children: ReactNode;
}

export const OrderProvider: React.FC<OrderProviderProps> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [orderStats, setOrderStats] = useState<OrderContextType['orderStats']>(null);
  const [paymentConfirmation, setPaymentConfirmation] = useState<{
    isProcessing: boolean;
    lastConfirmedOrder: Order | null;
    error: string | null;
  }>({
    isProcessing: false,
    lastConfirmedOrder: null,
    error: null
  });

  const fetchOrders = async (filters?: {
    startDate?: Date;
    endDate?: Date;
    customerName?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const fetchedOrders = await orderApi.getAll(filters);
      setOrders(fetchedOrders);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch orders';
      setError(errorMessage);
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const createOrder = async (orderData: {
    items: CartItem[];
    total: number;
    paymentAmount: number;
    change: number;
    customerName?: string;
    customerPhone?: string;
  }): Promise<Order> => {
    try {
      console.log('🛒 OrderContext.createOrder - Starting order creation with data:', orderData);
      setError(null);
      setPaymentConfirmation(prev => ({
        ...prev,
        isProcessing: true,
        error: null
      }));
      
      const orderItems = orderData.items.map(item => ({
        menuItemId: item.id,
        quantity: item.quantity,
        price: item.price
      }));

      // Log detailed order items for debugging
      console.log('📋 OrderContext.createOrder - Detailed order items:');
      orderItems.forEach((item, index) => {
        console.log(`  OrderItem ${index + 1}:`, {
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          price: item.price
        });
      });

      const apiOrderData = {
        items: orderItems,
        total: orderData.total,
        paymentAmount: orderData.paymentAmount,
        change: orderData.change,
        customerName: orderData.customerName,
        customerPhone: orderData.customerPhone
      };

      console.log('📤 OrderContext.createOrder - Sending to API:', apiOrderData);
      const newOrder = await orderApi.create(apiOrderData);
      console.log('📥 OrderContext.createOrder - API response:', newOrder);

      setOrders(prev => [newOrder, ...prev]);
      setCurrentOrder(newOrder);
      setPaymentConfirmation(prev => ({
        ...prev,
        isProcessing: false,
        lastConfirmedOrder: newOrder
      }));
      
      // Refresh stats after creating order
      fetchOrderStats();
      
      return newOrder;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create order';
      console.error('💥 OrderContext.createOrder - Error:', err);
      console.error('💥 OrderContext.createOrder - Error details:', {
        message: err.message,
        stack: err.stack,
        name: err.name,
        status: err.status,
        statusText: err.statusText
      });
      setError(errorMessage);
      setPaymentConfirmation(prev => ({
        ...prev,
        isProcessing: false,
        error: errorMessage
      }));
      throw err;
    }
  };

  const createOrderLocal = (orderData: {
    items: CartItem[];
    total: number;
    paymentAmount: number;
    change: number;
    customerName?: string;
    customerPhone?: string;
  }): Order => {
    console.log('🛒 OrderContext.createOrderLocal - Creating order in local state only:', orderData);
    
    const orderItems: OrderItem[] = orderData.items.map(item => ({
      id: `temp-item-${Date.now()}-${item.id}`, // Temporary item ID
      orderId: `temp-${Date.now()}`, // Will be updated with the order ID
      menuItemId: item.id,
      quantity: item.quantity,
      price: item.price
    }));

    // Create order object for local state only
    const newOrder: Order = {
      id: `temp-${Date.now()}`, // Temporary ID
      total: orderData.total,
      paymentAmount: orderData.paymentAmount,
      change: orderData.change,
      timestamp: new Date().toISOString(), // Using timestamp instead of createdAt
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      items: orderItems
    };

    console.log('📋 OrderContext.createOrderLocal - Created order:', newOrder);

    // Update local state only (no API call)
    setOrders(prev => [newOrder, ...prev]);
    setCurrentOrder(newOrder);
    setPaymentConfirmation(prev => ({
      ...prev,
      isProcessing: false,
      lastConfirmedOrder: newOrder
    }));
    
    return newOrder;
  };


  const updateCustomerInfo = async (
    orderId: string, 
    customerInfo: { customerName?: string; customerPhone?: string }
  ) => {
    try {
      setError(null);
      const updatedOrder = await orderApi.updateCustomerInfo(orderId, customerInfo);
      
      setOrders(prev => 
        prev.map(order => order.id === orderId ? updatedOrder : order)
      );
      
      if (currentOrder?.id === orderId) {
        setCurrentOrder(updatedOrder);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update customer info';
      setError(errorMessage);
      console.error('Error updating customer info:', err);
      throw err;
    }
  };

  const deleteOrder = async (orderId: string) => {
    try {
      console.log(`🗑️ OrderContext.deleteOrder - Starting deletion of order: ${orderId}`);
      setError(null);
      
      // Call the API to delete the order
      await orderApi.delete(orderId);
      console.log(`✅ OrderContext.deleteOrder - Successfully deleted order: ${orderId}`);
      
      // Update local state to remove the deleted order
      setOrders(prev => {
        const updatedOrders = prev.filter(order => order.id !== orderId);
        console.log(`📝 OrderContext.deleteOrder - Updated orders list. Previous count: ${prev.length}, New count: ${updatedOrders.length}`);
        return updatedOrders;
      });
      
      // Clear current order if it was the deleted one
      if (currentOrder?.id === orderId) {
        console.log(`📝 OrderContext.deleteOrder - Clearing current order: ${orderId}`);
        setCurrentOrder(null);
      }
      
      // Refresh stats after deletion
      console.log(`📊 OrderContext.deleteOrder - Refreshing order stats after deletion`);
      fetchOrderStats();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete order';
      console.error(`💥 OrderContext.deleteOrder - Error deleting order ${orderId}:`, err);
      setError(errorMessage);
      throw err;
    }
  };

  const getOrderById = async (orderId: string): Promise<Order> => {
    try {
      setError(null);
      const order = await orderApi.getById(orderId);
      setCurrentOrder(order);
      return order;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch order';
      setError(errorMessage);
      console.error('Error fetching order:', err);
      throw err;
    }
  };

  const refreshOrders = async () => {
    await fetchOrders();
  };

  const fetchOrderStats = async () => {
    try {
      setError(null);
      const stats = await orderApi.getOrderStats();
      setOrderStats(stats);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch order stats';
      setError(errorMessage);
      console.error('Error fetching order stats:', err);
    }
  };

  const getTodayOrders = async (): Promise<Order[]> => {
    try {
      setError(null);
      const todayOrders = await orderApi.getTodayOrders();
      return todayOrders;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch today orders';
      setError(errorMessage);
      console.error('Error fetching today orders:', err);
      throw err;
    }
  };


  const clearCurrentOrder = () => {
    setCurrentOrder(null);
  };

  const clearPaymentConfirmation = () => {
    setPaymentConfirmation({
      isProcessing: false,
      lastConfirmedOrder: null,
      error: null
    });
  };

  // Fetch orders and stats on component mount
  useEffect(() => {
    fetchOrders();
    fetchOrderStats();
  }, []);

  const value: OrderContextType = {
    orders,
    currentOrder,
    loading,
    error,
    orderStats,
    paymentConfirmation,
    fetchOrders,
    createOrder,
    createOrderLocal,
    updateCustomerInfo,
    deleteOrder,
    getOrderById,
    refreshOrders,
    fetchOrderStats,
    getTodayOrders,
    setCurrentOrder,
    clearCurrentOrder,
    clearPaymentConfirmation
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};