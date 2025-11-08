import { MenuItem } from '@/types';

const API_BASE_URL = 'http://localhost:3001/api/menu';

class MenuApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'MenuApiError';
  }
}

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new MenuApiError(
      errorData.error || `HTTP error! status: ${response.status}`,
      response.status
    );
  }
  return response.json();
};

export const menuApi = {
  getAll: async (): Promise<MenuItem[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}`);
      return await handleResponse(response);
    } catch (error) {
      console.error('Failed to fetch menu items:', error);
      throw error;
    }
  },

  getById: async (id: string): Promise<MenuItem> => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`);
      return await handleResponse(response);
    } catch (error) {
      console.error(`Failed to fetch menu item with id ${id}:`, error);
      throw error;
    }
  },

  create: async (item: Omit<MenuItem, 'id'>): Promise<MenuItem> => {
    try {
      const response = await fetch(`${API_BASE_URL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item),
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Failed to create menu item:', error);
      throw error;
    }
  },

  update: async (id: string, updates: Partial<MenuItem>): Promise<MenuItem> => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`Failed to update menu item with id ${id}:`, error);
      throw error;
    }
  },

  delete: async (id: string): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });
      await handleResponse(response);
    } catch (error) {
      console.error(`Failed to delete menu item with id ${id}:`, error);
      throw error;
    }
  },
};