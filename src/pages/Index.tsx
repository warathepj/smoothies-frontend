import { useState } from 'react';
import { MenuItem as MenuItemType, CartItem, Order } from '@/types';
import { MenuItem } from '@/components/MenuItem';
import { Cart } from '@/components/Cart';
import { PaymentProvider } from '@/contexts/CartContext';
import { MenuProvider, useMenu } from '@/contexts/MenuContext';
import { OrderProvider, useOrder } from '@/contexts/OrderContext';
import { OrderDetails } from '@/components/OrderDetails';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Settings, Clock, ShoppingCart } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MenuContent = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { toast } = useToast();
  const { menuItems, loading, error, refreshMenu } = useMenu();
  const { currentOrder, clearCurrentOrder } = useOrder();
  const navigate = useNavigate();

  const handleAddToCart = (item: MenuItemType) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => cartItem.id === item.id);
      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
    
    toast({
      title: 'เพิ่มลงตะกร้าแล้ว',
      description: `${item.name} ราคา ฿${item.price}`,
    });
  };

  const handleUpdateQuantity = (itemId: string, quantity: number) => {
    if (quantity === 0) {
      handleRemoveItem(itemId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
    toast({
      title: 'ลบรายการแล้ว',
      variant: 'destructive',
    });
  };

  const handleCheckout = (paymentDetails?: { amount: number; change: number }) => {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    if (paymentDetails) {
      toast({
        title: '✅ สั่งซื้อสำเร็จ!',
        description: `ยอดรวม ฿${total} - รับชำระ ฿${paymentDetails.amount} - เงินทอน ฿${paymentDetails.change}`,
      });
    } else {
      toast({
        title: '✅ สั่งซื้อสำเร็จ!',
        description: `ยอดรวม ฿${total} - กำลังเตรียมเครื่องดื่มของคุณ`,
      });
    }
    
    setCart([]);
    
    // Redirect to home page after successful payment
    navigate('/');
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-background/80 border-b-2 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent flex items-center gap-2">
                <Sparkles className="w-8 h-8 text-primary" />
                Smoothie Bar POS
              </h1>
              <p className="text-muted-foreground mt-1">กดเพิ่ม เพื่อเลือกเครื่องดื่มในการขาย</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={refreshMenu}
                disabled={loading}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                รีเฟรช
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/admin')}
                className="flex items-center gap-2"
              >
                <Settings className="w-4 h-4" />
                แอดมิน
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertDescription className="text-red-800">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        )}

        {/* Main Content */}
        {!loading && !error && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {menuItems
                    .filter(item => item.available !== false)
                    .map((item) => (
                      <MenuItem key={item.id} item={item} onAddToCart={handleAddToCart} />
                    ))}
                </div>
              </div>

              {/* Cart Section */}
              <div className="lg:col-span-1">
                <div className="sticky top-24">
                  <PaymentProvider total={cart.reduce((sum, item) => sum + item.price * item.quantity, 0)}>
                    <Cart
                      items={cart}
                      onUpdateQuantity={handleUpdateQuantity}
                      onRemoveItem={handleRemoveItem}
                      onCheckout={handleCheckout}
                      enableOrderCreation={true}
                    />
                  </PaymentProvider>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const Index = () => {
  return (
    <MenuProvider>
      <OrderProvider>
        <MenuContent />
      </OrderProvider>
    </MenuProvider>
  );
};

export default Index;
