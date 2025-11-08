// This file has been commented out as part of removing order history functionality from the application
// If you need to restore order history functionality, uncomment this file and update imports in Index.tsx and OrderManagement.tsx

/*
import React, { useState, useEffect } from 'react';
import { Order, OrderItem } from '@/types';
import { useOrder } from '@/contexts/OrderContext';
import { PaymentJsonView } from './PaymentJsonView';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Calendar,
  Clock,
  User,
  Phone,
  Search,
  Filter,
  RefreshCw,
  DollarSign,
  List,
  Code,
  Eye
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface OrderHistoryProps {
  onOrderSelect?: (order: Order) => void;
  showFilters?: boolean;
  showSearch?: boolean;
  className?: string;
  orders?: Order[]; // Optional prop to override the orders from context
  enableJsonView?: boolean; // New prop to enable JSON view
}

interface OrderFilters {
  dateRange?: 'today' | 'week' | 'month' | 'all';
  customerName?: string;
}

export const OrderHistory: React.FC<OrderHistoryProps> = ({
  onOrderSelect,
  showFilters = true,
  showSearch = true,
  className,
  orders: propOrders,
  enableJsonView = true // Default to true
}) => {
  const { orders: contextOrders, loading, error, fetchOrders, refreshOrders } = useOrder();
  const orders = propOrders || contextOrders; // Use prop orders if provided, otherwise use context
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [filters, setFilters] = useState<OrderFilters>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [isJsonView, setIsJsonView] = useState(false);
  const [selectedOrderForJson, setSelectedOrderForJson] = useState<Order | null>(null);

  // Apply filters and search
  useEffect(() => {
    let result = [...orders];

    // Apply date range filter
    if (filters.dateRange && filters.dateRange !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      let startDate: Date;
      switch (filters.dateRange) {
        case 'today':
          startDate = today;
          break;
        case 'week':
          startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          startDate = new Date(today.getFullYear(), today.getMonth(), 1);
          break;
        default:
          startDate = new Date(0);
      }
      
      result = result.filter(order => new Date(order.timestamp) >= startDate);
    }

    // Apply customer name filter
    if (filters.customerName) {
      result = result.filter(order =>
        order.customerName?.toLowerCase().includes(filters.customerName!.toLowerCase()) ||
        (order as any).customerInfo?.name?.toLowerCase().includes(filters.customerName!.toLowerCase())
      );
    }

    // Apply search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(order =>
        order.id.toLowerCase().includes(term) ||
        order.customerName?.toLowerCase().includes(term) ||
        order.customerPhone?.includes(term) ||
        order.items?.some(item =>
          item.menuItem?.name.toLowerCase().includes(term)
        )
      );
    }

    // Sort by timestamp (newest first)
    result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    setFilteredOrders(result);
  }, [orders, filters, searchTerm]);

  const handleFilterChange = (key: keyof OrderFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleRefresh = async () => {
    await refreshOrders();
  };

  const formatDate = (date: Date | string) => {
    // Debug logging to identify the problematic timestamp
    console.log('formatDate input:', date, 'type:', typeof date);
    
    // Check for invalid values
    if (date === null || date === undefined || date === '') {
      console.error('Invalid timestamp: null, undefined, or empty string');
      return 'ไม่ระบุวันที่';
    }
    
    const dateObj = new Date(date);
    
    // Check if the date is valid
    if (isNaN(dateObj.getTime())) {
      console.error('Invalid date created from:', date);
      return 'วันที่ไม่ถูกต้อง';
    }
    
    return new Intl.DateTimeFormat('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(dateObj);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(amount);
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">กำลังโหลดประวัติออเดอร์...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center py-8">
            <p className="text-red-500 mb-2">เกิดข้อผิดพลาดในการโหลดประวัติออเดอร์</p>
            <Button onClick={handleRefresh} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              ลองใหม่
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            ประวัติออเดอร์
            <Badge variant="secondary" className="ml-2">
              {filteredOrders.length} ออเดอร์
            </Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            {enableJsonView && (
              <Button
                onClick={() => {
                  setIsJsonView(!isJsonView);
                  setSelectedOrderForJson(null);
                }}
                variant={isJsonView ? "default" : "outline"}
                size="sm"
                className="flex items-center gap-2"
              >
                {isJsonView ? (
                  <>
                    <List className="w-4 h-4" />
                    มุมมองปกติ
                  </>
                ) : (
                  <>
                    <Code className="w-4 h-4" />
                    มุมมอง JSON
                  </>
                )}
              </Button>
            )}
            <Button onClick={handleRefresh} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              รีเฟรช
            </Button>
          </div>
        </div>
        
        {(showFilters || showSearch) && (
          <div className="space-y-3">
            {showSearch && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="ค้นหาออเดอร์..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            )}
            
            {showFilters && (
              <div className="flex flex-wrap gap-2">
                <Select
                  value={filters.dateRange || ''}
                  onValueChange={(value) => 
                    handleFilterChange('dateRange', value)
                  }
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="ช่วงเวลา" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">ทุกช่วงเวลา</SelectItem>
                    <SelectItem value="today">วันนี้</SelectItem>
                    <SelectItem value="week">7 วันล่าสุด</SelectItem>
                    <SelectItem value="month">เดือนนี้</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select
                  value={filters.customerName || 'all'}
                  onValueChange={(value) => 
                    handleFilterChange('customerName', value === 'all' ? undefined : value)
                  }
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="ลูกค้า" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">ทุกลูกค้า</SelectItem>
                  </SelectContent>
                </Select>
                
                {(filters.dateRange !== 'all' || filters.customerName || searchTerm) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFilters({});
                      setSearchTerm('');
                    }}
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    ล้างตัวกรอง
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </CardHeader>
      
      <CardContent className="p-0">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">
              {searchTerm || filters.dateRange !== 'all'
                ? 'ไม่พบออเดอร์ที่ตรงกับเงื่อนไข'
                : 'ยังไม่มีประวัติออเดอร์'
              }
            </p>
          </div>
        ) : isJsonView ? (
          <div className="p-4">
            {selectedOrderForJson ? (
              <div className="space-y-4">
                <Button
                  variant="outline"
                  onClick={() => setSelectedOrderForJson(null)}
                  className="mb-4"
                >
                  ← กลับไปยังรายการออเดอร์
                </Button>
                <PaymentJsonView order={selectedOrderForJson} />
              </div>
            ) : (
              <ScrollArea className="h-[600px]">
                <div className="space-y-2 p-4">
                  {filteredOrders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onSelect={onOrderSelect}
                      formatDate={formatDate}
                      formatCurrency={formatCurrency}
                    />
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        ) : (
          <ScrollArea className="h-[600px]">
            <div className="space-y-2 p-4">
              {filteredOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onSelect={onOrderSelect}
                  formatDate={formatDate}
                  formatCurrency={formatCurrency}
                />
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};

interface OrderCardProps {
  order: Order;
  onSelect?: (order: Order) => void;
  formatDate: (date: Date | string) => string;
  formatCurrency: (amount: number) => string;
}

const OrderCard: React.FC<OrderCardProps> = ({
  order,
  onSelect,
  formatDate,
  formatCurrency
}) => {
  // Debug logging for the order being processed
  console.log('OrderCard processing order:', order.id, 'timestamp:', order.timestamp);
  console.log('Full order object:', JSON.stringify(order, null, 2));
  
  const handleClick = () => {
    if (onSelect) {
      onSelect(order);
    }
  };

  return (
    <Card 
      className={cn(
        "cursor-pointer transition-all hover:shadow-md",
        onSelect && "hover:bg-accent/50"
      )}
      onClick={handleClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-sm text-muted-foreground">
                #{order.id ? order.id.slice(-8) : 'N/A'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-3 h-3" />
            {formatDate(order.timestamp)}
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <DollarSign className="w-3 h-3" />
            <span className="font-bold text-lg">{formatCurrency(order.total)}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <DollarSign className="w-3 h-3" />
            <span className="font-medium">{formatCurrency(order.paymentAmount)}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <DollarSign className="w-3 h-3" />
            <span className="font-medium text-green-600">{formatCurrency(order.change)}</span>
          </div>
        </div>
        
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm text-muted-foreground">
                {order.items?.length || 0} รายการ
              </span>
            </div>
          </div>
          
          <div className="text-right">
            <div className="font-medium">
              {order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0} ชิ้น
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {(order.customerName || (order as any).customerInfo?.name) && (
              <div className="flex items-center gap-1">
                <User className="w-3 h-3 text-muted-foreground" />
                <span>{order.customerName || (order as any).customerInfo?.name}</span>
              </div>
            )}
          </div>
          
          <div className="text-right">
            {onSelect && (
              <Button variant="ghost" size="sm">
                <Eye className="w-4 h-4 mr-2" />
                ดูรายละเอียด
              </Button>
            )}
          </div>
        </div>
        
        <div className="mt-3 flex flex-wrap gap-1">
          {order.items?.slice(0, 3).map((item) => (
            <Badge key={item.id} variant="outline" className="text-xs">
              {item.quantity}x {item.menuItem?.name || 'สินค้า'}
            </Badge>
          ))}
          {(order.items?.length || 0) > 3 && (
            <Badge variant="outline" className="text-xs">
              +{(order.items?.length || 0) - 3} รายการอื่น
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderHistory;
*/