import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  Settings, 
  ShoppingCart, 
  TrendingUp,
  Package,
  DollarSign
} from 'lucide-react';
import { MenuItemList } from './MenuItemList';
import { useMenuAdmin } from '@/hooks/useMenu';

export const MenuAdminPanel: React.FC = () => {
  const { 
    menuItems, 
    getAvailableItems, 
    getUnavailableItems,
    getItemsByCategory 
  } = useMenuAdmin();

  const availableItems = getAvailableItems();
  const unavailableItems = getUnavailableItems();
  const fruitItems = getItemsByCategory('fruit');
  const berryItems = getItemsByCategory('berry');
  const tropicalItems = getItemsByCategory('tropical');
  const greenItems = getItemsByCategory('green');

  const totalValue = menuItems.reduce((sum, item) => sum + item.price, 0);
  const availableValue = availableItems.reduce((sum, item) => sum + item.price, 0);

  const stats = [
    {
      title: 'ทั้งหมด',
      value: menuItems.length,
      icon: Package,
      color: 'text-blue-600',
    },
    {
      title: 'พร้อมขาย',
      value: availableItems.length,
      icon: ShoppingCart,
      color: 'text-green-600',
    },
    {
      title: 'หมด',
      value: unavailableItems.length,
      icon: Settings,
      color: 'text-red-600',
    },
    {
      title: 'มูลค่ารวม',
      value: `฿${totalValue}`,
      icon: DollarSign,
      color: 'text-purple-600',
    },
  ];

  const categoryStats = [
    { name: 'ผลไม้', count: fruitItems.length, color: 'bg-orange-100 text-orange-800' },
    { name: 'เบอร์รี่', count: berryItems.length, color: 'bg-purple-100 text-purple-800' },
    { name: 'เขตร้อน', count: tropicalItems.length, color: 'bg-yellow-100 text-yellow-800' },
    { name: 'สุขภาพ', count: greenItems.length, color: 'bg-green-100 text-green-800' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">จัดการเมนู</h1>
        <Button variant="outline" className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4" />
          ดูรายงาน
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Category Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            สถิติตามหมวดหมู่
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {categoryStats.map((category, index) => (
              <Badge key={index} className={category.color}>
                {category.name}: {category.count} เมนู
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="menu-items" className="space-y-4">
        <TabsList>
          <TabsTrigger value="menu-items">จัดการเมนู</TabsTrigger>
          <TabsTrigger value="categories">หมวดหมู่</TabsTrigger>
          <TabsTrigger value="analytics">วิเคราะห์</TabsTrigger>
        </TabsList>

        <TabsContent value="menu-items">
          <MenuItemList />
        </TabsContent>

        <TabsContent value="categories">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categoryStats.map((category, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{category.name}</span>
                    <Badge className={category.color}>
                      {category.count} เมนู
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {index === 0 && fruitItems.slice(0, 3).map(item => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.name}</span>
                        <span>฿{item.price}</span>
                      </div>
                    ))}
                    {index === 1 && berryItems.slice(0, 3).map(item => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.name}</span>
                        <span>฿{item.price}</span>
                      </div>
                    ))}
                    {index === 2 && tropicalItems.slice(0, 3).map(item => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.name}</span>
                        <span>฿{item.price}</span>
                      </div>
                    ))}
                    {index === 3 && greenItems.slice(0, 3).map(item => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.name}</span>
                        <span>฿{item.price}</span>
                      </div>
                    ))}
                    {((index === 0 && fruitItems.length > 3) ||
                      (index === 1 && berryItems.length > 3) ||
                      (index === 2 && tropicalItems.length > 3) ||
                      (index === 3 && greenItems.length > 3)) && (
                      <div className="text-sm text-muted-foreground">
                        ...และอีก {category.count - 3} เมนู
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>สถานะเมนู</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>เมนูทั้งหมด</span>
                    <span className="font-bold">{menuItems.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>เมนูที่พร้อมขาย</span>
                    <span className="font-bold text-green-600">{availableItems.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>เมนูที่หมด</span>
                    <span className="font-bold text-red-600">{unavailableItems.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>มูลค่าเมนูทั้งหมด</span>
                    <span className="font-bold">฿{totalValue}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>มูลค่าเมนูที่พร้อมขาย</span>
                    <span className="font-bold text-green-600">฿{availableValue}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>การกระจายตามหมวดหมู่</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categoryStats.map((category, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <Badge className={category.color}>
                        {category.name}
                      </Badge>
                      <span className="font-bold">{category.count} เมนู</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};