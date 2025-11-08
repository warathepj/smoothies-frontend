import React from 'react';
import { MenuProvider, useMenu } from '@/contexts/MenuContext';
import { OrderProvider } from '@/contexts/OrderContext';
import { OrderItemProvider } from '@/contexts/OrderItemContext';
import { MenuAdminPanel } from '@/components/admin/MenuAdminPanel';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Settings, Utensils, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminContent: React.FC = () => {
  const navigate = useNavigate();
  const { menuItems } = useMenu();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-background/80 border-b-2 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/')}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                กลับไปหน้าขาย
              </Button>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent flex items-center gap-2">
                  <Settings className="w-8 h-8 text-primary" />
                  แผงควบคุมร้าน
                </h1>
                <p className="text-muted-foreground mt-1">จัดการเมนู ออเดอร์ และตั้งค่าร้าน</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Admin Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/admin/menu')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Utensils className="w-5 h-5 text-primary" />
                จัดการเมนู
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                เพิ่ม แก้ไข และลบรายการเมนูเครื่องดื่ม
              </p>
              <div className="mt-4 text-2xl font-bold text-primary">
                {menuItems.length} รายการ
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/admin/orders')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-blue-600" />
                จัดการออเดอร์
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                ติดตามและจัดการสถานะออเดอร์ทั้งหมด
              </p>
              <div className="mt-4 text-2xl font-bold text-blue-600">
                ดูออเดอร์
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Menu Management Section */}
        <MenuAdminPanel />
      </div>
    </div>
  );
};

const Admin: React.FC = () => {
  return (
    <MenuProvider>
      <OrderProvider>
        <OrderItemProvider>
          <AdminContent />
        </OrderItemProvider>
      </OrderProvider>
    </MenuProvider>
  );
};

export default Admin;