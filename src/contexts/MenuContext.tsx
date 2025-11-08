import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { MenuItem } from '@/types';
import { menuApi } from '@/services/menuApi';

interface MenuContextType {
  menuItems: MenuItem[];
  loading: boolean;
  error: string | null;
  fetchMenuItems: () => Promise<void>;
  createMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<void>;
  updateMenuItem: (id: string, updates: Partial<MenuItem>) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;
  getMenuItemById: (id: string) => MenuItem | undefined;
  refreshMenu: () => Promise<void>;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export const useMenu = () => {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
};

export const useMenuItem = (id: string) => {
  const { getMenuItemById } = useMenu();
  return getMenuItemById(id);
};

interface MenuProviderProps {
  children: ReactNode;
}

export const MenuProvider: React.FC<MenuProviderProps> = ({ children }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔍 MenuContext.fetchMenuItems - Fetching menu items from API...');
      const items = await menuApi.getAll();
      console.log('📥 MenuContext.fetchMenuItems - Received menu items:', items);
      setMenuItems(items);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch menu items';
      setError(errorMessage);
      console.error('💥 MenuContext.fetchMenuItems - Error fetching menu items:', err);
    } finally {
      setLoading(false);
    }
  };

  const createMenuItem = async (item: Omit<MenuItem, 'id'>) => {
    try {
      setError(null);
      const newItem = await menuApi.create(item);
      setMenuItems(prev => [...prev, newItem]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create menu item';
      setError(errorMessage);
      console.error('Error creating menu item:', err);
      throw err;
    }
  };

  const updateMenuItem = async (id: string, updates: Partial<MenuItem>) => {
    try {
      setError(null);
      const updatedItem = await menuApi.update(id, updates);
      setMenuItems(prev => 
        prev.map(item => item.id === id ? updatedItem : item)
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update menu item';
      setError(errorMessage);
      console.error('Error updating menu item:', err);
      throw err;
    }
  };

  const deleteMenuItem = async (id: string) => {
    try {
      setError(null);
      await menuApi.delete(id);
      setMenuItems(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete menu item';
      setError(errorMessage);
      console.error('Error deleting menu item:', err);
      throw err;
    }
  };

  const getMenuItemById = (id: string): MenuItem | undefined => {
    return menuItems.find(item => item.id === id);
  };

  const refreshMenu = async () => {
    await fetchMenuItems();
  };

  // Fetch menu items on component mount
  useEffect(() => {
    fetchMenuItems();
  }, []);

  const value: MenuContextType = {
    menuItems,
    loading,
    error,
    fetchMenuItems,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    getMenuItemById,
    refreshMenu,
  };

  return (
    <MenuContext.Provider value={value}>
      {children}
    </MenuContext.Provider>
  );
};