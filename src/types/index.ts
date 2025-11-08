export interface MenuItem {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  category: 'fruit' | 'berry' | 'tropical' | 'green';
  available?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface Order {
  id: string;
  total: number;
  paymentAmount: number;
  change: number;
  timestamp: Date | string; // Allow both Date and string for flexibility
  customerName?: string;
  customerPhone?: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  price: number;
  menuItem?: MenuItem;
}

