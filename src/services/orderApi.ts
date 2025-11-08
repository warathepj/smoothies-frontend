import { Order, OrderItem } from '@/types';

const API_BASE_URL = 'http://localhost:3001/api/orders';

class OrderApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'OrderApiError';
  }
}

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new OrderApiError(
      errorData.error || `HTTP error! status: ${response.status}`,
      response.status
    );
  }
  return response.json();
};

export const orderApi = {
  getAll: async (filters?: {
    startDate?: Date;
    endDate?: Date;
    customerName?: string;
  }): Promise<Order[]> => {
    try {
      const params = new URLSearchParams();
      
      if (filters?.startDate) params.append('startDate', filters.startDate.toISOString());
      if (filters?.endDate) params.append('endDate', filters.endDate.toISOString());
      if (filters?.customerName) params.append('customerName', filters.customerName);
      
      const queryString = params.toString() ? `?${params.toString()}` : '';
      const response = await fetch(`${API_BASE_URL}${queryString}`);
      return await handleResponse(response);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      throw error;
    }
  },

  getById: async (id: string): Promise<Order> => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`);
      return await handleResponse(response);
    } catch (error) {
      console.error(`Failed to fetch order with id ${id}:`, error);
      throw error;
    }
  },

  create: async (orderData: {
    items: Array<{
      menuItemId: string;
      quantity: number;
      price: number;
    }>;
    total: number;
    paymentAmount: number;
    change: number;
    customerName?: string;
    customerPhone?: string;
  }): Promise<Order> => {
    try {
      console.log('📤 orderApi.create - Sending order to backend:', orderData);
      const response = await fetch(`${API_BASE_URL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
      
      const result = await handleResponse(response);
      console.log('📥 orderApi.create - Backend response:', result);
      return result;
    } catch (error) {
      console.error('💥 orderApi.create - Failed to create order:', error);
      throw error;
    }
  },


  updateCustomerInfo: async (
    id: string, 
    customerInfo: { customerName?: string; customerPhone?: string }
  ): Promise<Order> => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}/customer`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(customerInfo),
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`Failed to update customer info for order ${id}:`, error);
      throw error;
    }
  },

  delete: async (id: string): Promise<void> => {
    try {
      console.log(`🗑️ orderApi.delete - Sending DELETE request for order: ${id}`);
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });
      
      console.log(`📡 orderApi.delete - Response status: ${response.status} ${response.statusText}`);
      
      const result = await handleResponse(response);
      console.log(`✅ orderApi.delete - Successfully deleted order: ${id}`, result);
      return result;
    } catch (error) {
      console.error(`💥 orderApi.delete - Failed to delete order with id ${id}:`, error);
      throw error;
    }
  },

  getTodayOrders: async (): Promise<Order[]> => {
    try {
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
      
      return await orderApi.getAll({
        startDate: startOfDay,
        endDate: endOfDay
      });
    } catch (error) {
      console.error('Failed to fetch today orders:', error);
      throw error;
    }
  },


  getOrderStats: async (): Promise<{
    totalOrders: number;
    totalRevenue: number;
    todayOrders: number;
    todayRevenue: number;
  }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/stats`);
      return await handleResponse(response);
    } catch (error) {
      console.error('Failed to fetch order stats:', error);
      throw error;
    }
  }
};