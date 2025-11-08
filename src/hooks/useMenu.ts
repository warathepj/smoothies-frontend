import { useMenu as useMenuContext } from '@/contexts/MenuContext';
import { MenuItem } from '@/types';

export const useMenu = () => {
  const context = useMenuContext();
  return context;
};

export const useMenuItem = (id: string) => {
  const { getMenuItemById, menuItems } = useMenuContext();
  return getMenuItemById(id);
};

export const useMenuAdmin = () => {
  const {
    menuItems,
    loading,
    error,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    refreshMenu,
  } = useMenuContext();

  const toggleAvailability = async (id: string) => {
    const item = menuItems.find(item => item.id === id);
    if (item) {
      await updateMenuItem(id, { available: !item.available });
    }
  };

  const updateAvailability = async (id: string, available: boolean) => {
    await updateMenuItem(id, { available });
  };

  const createItem = async (item: Omit<MenuItem, 'id'>) => {
    await createMenuItem(item);
  };

  const updateItem = async (id: string, updates: Partial<MenuItem>) => {
    await updateMenuItem(id, updates);
  };

  const deleteItem = async (id: string) => {
    await deleteMenuItem(id);
  };

  const getItemsByCategory = (category: string) => {
    return menuItems.filter(item => item.category === category);
  };

  const getAvailableItems = () => {
    return menuItems.filter(item => item.available);
  };

  const getUnavailableItems = () => {
    return menuItems.filter(item => !item.available);
  };

  return {
    menuItems,
    loading,
    error,
    createItem,
    updateItem,
    deleteItem,
    toggleAvailability,
    updateAvailability,
    refreshMenu,
    getItemsByCategory,
    getAvailableItems,
    getUnavailableItems,
  };
};