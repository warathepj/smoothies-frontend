import React, { useState, useEffect } from 'react';
import { Order, OrderItem } from '@/types';
import { useOrder } from '@/contexts/OrderContext';
import { OrderDetails } from '@/components/OrderDetails';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  BarChart3,
  Clock,
  DollarSign,
  TrendingUp,
  Users,
  ShoppingCart,
  CheckCircle,
  ArrowUpDown,
  Search,
  Calendar,
  Eye,
  Edit,
  Trash2,
  ChevronDown,
  ChevronUp,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

const OrderManagement = () => {
  const navigate = useNavigate();
  const {
    orders,
    loading,
    error,
    orderStats,
    fetchOrderStats,
    getTodayOrders,
    deleteOrder
  } = useOrder();
  
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [todayOrders, setTodayOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: 'asc' | 'desc';
  } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [deleteConfirmOrder, setDeleteConfirmOrder] = useState<Order | null>(null);
  const [dateFilter, setDateFilter] = useState<{
    startDate: Date | null;
    endDate: Date | null;
  }>({ startDate: null, endDate: null });

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const today = await getTodayOrders();
        setTodayOrders(today);
        fetchOrderStats();
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      }
    };

    loadDashboardData();
  }, [getTodayOrders, fetchOrderStats]);

  const handleOrderSelect = (order: Order) => {
    setSelectedOrder(order);
  };

  const handleBackToOrders = () => {
    setSelectedOrder(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(amount);
  };

  const formatDateTime = (timestamp: string | Date) => {
    const date = new Date(timestamp);
    return date.toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const toggleRowExpansion = (orderId: string) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(orderId)) {
        newSet.delete(orderId);
      } else {
        newSet.add(orderId);
      }
      return newSet;
    });
  };

  const handleDeleteOrder = (order: Order) => {
    setDeleteConfirmOrder(order);
  };

  const confirmDelete = async () => {
    if (deleteConfirmOrder) {
      try {
        await deleteOrder(deleteConfirmOrder.id);
        setDeleteConfirmOrder(null);
      } catch (error) {
        console.error('Failed to delete order:', error);
      }
    }
  };

  const clearFilters = () => {
    setDateFilter({ startDate: null, endDate: null });
    setSearchTerm('');
  };

  const sortedAndFilteredOrders = React.useMemo(() => {
    let filteredOrders = [...orders];
    
    // Apply search filter
    if (searchTerm) {
      filteredOrders = filteredOrders.filter(order =>
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.customerName && order.customerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (order.customerPhone && order.customerPhone.includes(searchTerm))
      );
    }
    
    // Apply date filter
    if (dateFilter.startDate) {
      filteredOrders = filteredOrders.filter(order =>
        new Date(order.timestamp) >= dateFilter.startDate!
      );
    }
    
    if (dateFilter.endDate) {
      filteredOrders = filteredOrders.filter(order =>
        new Date(order.timestamp) <= dateFilter.endDate!
      );
    }
    
    // Apply sorting
    if (sortConfig !== null) {
      filteredOrders.sort((a, b) => {
        let aValue: any = a[sortConfig.key as keyof Order];
        let bValue: any = b[sortConfig.key as keyof Order];
        
        // Handle special cases
        if (sortConfig.key === 'itemsCount') {
          aValue = a.items.length;
          bValue = b.items.length;
        }
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    
    return filteredOrders;
  }, [orders, sortConfig, searchTerm, dateFilter]);

  if (selectedOrder) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <OrderDetails
            order={selectedOrder}
            onBack={handleBackToOrders}
            showBackButton={true}
            allowCustomerEdit={true}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <ShoppingCart className="w-8 h-8 text-primary" />
              จัดการออเดอร์
            </h1>
            <p className="text-muted-foreground mt-1">จัดการและติดตามสถานะออเดอร์ทั้งหมด</p>
          </div>
          
          <Button
            variant="outline"
            onClick={() => navigate('/admin')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            กลับไปแอดมิน
          </Button>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">เกิดข้อผิดพลาด: {error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        )}

        {/* Main Content */}
        {!loading && !error && (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">ภาพรวม</TabsTrigger>
              <TabsTrigger value="orders">ออเดอร์ทั้งหมด</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">ยอดขายวันนี้</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {orderStats ? formatCurrency(orderStats.todayRevenue) : '฿0'}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {orderStats ? orderStats.todayOrders : 0} ออเดอร์
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">ออเดอร์รอดำเนินการ</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {orderStats ? formatCurrency(orderStats.totalRevenue) : '฿0'}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {orderStats ? orderStats.totalOrders : 0} ออเดอร์
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">ลูกค้าทั้งหมด</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {orderStats ? orderStats.totalOrders : 0}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      คนทั้งหมด
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">ออเดอร์ล่าสุด</CardTitle>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">วันนี้:</span>
                        <span className="font-medium">{todayOrders.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">รายการ:</span>
                        <span className="font-medium">
                          {todayOrders.reduce((sum, order) => sum + order.items.length, 0)}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      ออเดอร์ทั้งหมดทั้งหมดในวันนี้
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Orders Tab */}
            <TabsContent value="orders" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    ออเดอร์ทั้งหมด
                    <Badge variant="secondary" className="ml-2">
                      {sortedAndFilteredOrders.length} ออเดอร์
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Search and Filter Controls */}
                  <div className="flex flex-col lg:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        placeholder="ค้นหาตาม Order ID, ชื่อลูกค้า, หรือเบอร์โทรศัพท์..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-full"
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input
                          type="date"
                          placeholder="วันที่เริ่มต้น"
                          value={dateFilter.startDate ? dateFilter.startDate.toISOString().split('T')[0] : ''}
                          onChange={(e) => setDateFilter(prev => ({
                            ...prev,
                            startDate: e.target.value ? new Date(e.target.value) : null
                          }))}
                          className="pl-10"
                        />
                      </div>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input
                          type="date"
                          placeholder="วันที่สิ้นสุด"
                          value={dateFilter.endDate ? dateFilter.endDate.toISOString().split('T')[0] : ''}
                          onChange={(e) => setDateFilter(prev => ({
                            ...prev,
                            endDate: e.target.value ? new Date(e.target.value) : null
                          }))}
                          className="pl-10"
                        />
                      </div>
                      <Button
                        variant="outline"
                        onClick={clearFilters}
                        className="flex items-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        ล้างตัวกรอง
                      </Button>
                    </div>
                  </div>

                  {/* Orders Table */}
                  {sortedAndFilteredOrders.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        {searchTerm || dateFilter.startDate || dateFilter.endDate
                          ? 'ไม่พบออเดอร์ที่ตรงกับเงื่อนไขการค้นหา'
                          : 'ไม่มีข้อมูลออเดอร์'}
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>
                              <Button
                                variant="ghost"
                                onClick={() => handleSort('id')}
                                className="h-auto p-0 font-semibold flex items-center gap-1"
                              >
                                Order ID
                                <ArrowUpDown className="w-3 h-3" />
                              </Button>
                            </TableHead>
                            <TableHead>
                              <Button
                                variant="ghost"
                                onClick={() => handleSort('timestamp')}
                                className="h-auto p-0 font-semibold flex items-center gap-1"
                              >
                                วันที่/เวลา
                                <ArrowUpDown className="w-3 h-3" />
                              </Button>
                            </TableHead>
                            <TableHead>
                              <Button
                                variant="ghost"
                                onClick={() => handleSort('customerName')}
                                className="h-auto p-0 font-semibold flex items-center gap-1"
                              >
                                ชื่อลูกค้า
                                <ArrowUpDown className="w-3 h-3" />
                              </Button>
                            </TableHead>
                            <TableHead>เบอร์โทรศัพท์</TableHead>
                            <TableHead>
                              <Button
                                variant="ghost"
                                onClick={() => handleSort('itemsCount')}
                                className="h-auto p-0 font-semibold flex items-center gap-1"
                              >
                                รายการ
                                <ArrowUpDown className="w-3 h-3" />
                              </Button>
                            </TableHead>
                            <TableHead>
                              <Button
                                variant="ghost"
                                onClick={() => handleSort('total')}
                                className="h-auto p-0 font-semibold flex items-center gap-1"
                              >
                                ยอดรวม
                                <ArrowUpDown className="w-3 h-3" />
                              </Button>
                            </TableHead>
                            <TableHead>
                              <Button
                                variant="ghost"
                                onClick={() => handleSort('paymentAmount')}
                                className="h-auto p-0 font-semibold flex items-center gap-1"
                              >
                                ชำระ
                                <ArrowUpDown className="w-3 h-3" />
                              </Button>
                            </TableHead>
                            <TableHead>
                              <Button
                                variant="ghost"
                                onClick={() => handleSort('change')}
                                className="h-auto p-0 font-semibold flex items-center gap-1"
                              >
                                เงินทอน
                                <ArrowUpDown className="w-3 h-3" />
                              </Button>
                            </TableHead>
                            <TableHead>จัดการ</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {sortedAndFilteredOrders.map((order) => (
                            <React.Fragment key={order.id}>
                              <TableRow className="hover:bg-muted/50">
                                <TableCell className="font-medium">{order.id}</TableCell>
                                <TableCell>{formatDateTime(order.timestamp)}</TableCell>
                                <TableCell>{order.customerName || '-'}</TableCell>
                                <TableCell>{order.customerPhone || '-'}</TableCell>
                                <TableCell>{order.items.length}</TableCell>
                                <TableCell className="font-medium">{formatCurrency(order.total)}</TableCell>
                                <TableCell>{formatCurrency(order.paymentAmount)}</TableCell>
                                <TableCell>{formatCurrency(order.change)}</TableCell>
                                <TableCell>
                                  <div className="flex flex-col sm:flex-row gap-1">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleOrderSelect(order)}
                                      className="flex items-center gap-1"
                                    >
                                      <Eye className="w-3 h-3" />
                                      ดู
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleOrderSelect(order)}
                                      className="flex items-center gap-1"
                                    >
                                      <Edit className="w-3 h-3" />
                                      แก้ไข
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleDeleteOrder(order)}
                                      className="flex items-center gap-1 text-red-600 hover:text-red-700"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      ลบ
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => toggleRowExpansion(order.id)}
                                      className="flex items-center gap-1"
                                    >
                                      {expandedRows.has(order.id) ? (
                                        <ChevronUp className="w-3 h-3" />
                                      ) : (
                                        <ChevronDown className="w-3 h-3" />
                                      )}
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                              
                              {/* Expandable row for order items */}
                              {expandedRows.has(order.id) && (
                                <TableRow>
                                  <TableCell colSpan={9} className="p-0">
                                    <div className="p-4 bg-muted/30 border-l-4 border-primary">
                                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                                        <ShoppingCart className="w-4 h-4" />
                                        รายการสินค้าในออเดอร์ {order.id}
                                      </h4>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {order.items.map((item, index) => (
                                          <div key={index} className="flex justify-between items-center p-2 bg-background rounded border">
                                            <div>
                                              <span className="font-medium">{item.menuItemId}</span>
                                              <span className="text-muted-foreground ml-2">x {item.quantity}</span>
                                            </div>
                                            <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
                                          </div>
                                        ))}
                                      </div>
                                      <div className="mt-3 pt-3 border-t flex justify-between items-center">
                                        <span className="font-semibold">รวมทั้งหมด:</span>
                                        <span className="font-bold text-lg">{formatCurrency(order.total)}</span>
                                      </div>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              )}
                            </React.Fragment>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Delete Confirmation Dialog */}
              <Dialog open={!!deleteConfirmOrder} onOpenChange={() => setDeleteConfirmOrder(null)}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>ยืนยันการลบออเดอร์</DialogTitle>
                    <DialogDescription>
                      คุณแน่ใจหรือไม่ที่ต้องการลบออเดอร์ {deleteConfirmOrder?.id}?
                      การดำเนินการนี้ไม่สามารถย้อนกลับได้
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setDeleteConfirmOrder(null)}>
                      ยกเลิก
                    </Button>
                    <Button variant="destructive" onClick={confirmDelete}>
                      ลบออเดอร์
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
};

export default OrderManagement;