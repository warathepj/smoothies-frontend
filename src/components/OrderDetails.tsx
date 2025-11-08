import React, { useState } from 'react';
import { Order, OrderItem } from '@/types';
import { useOrder } from '@/contexts/OrderContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Calendar,
  Clock,
  User,
  Phone,
  DollarSign,
  Receipt,
  ArrowLeft,
  Edit,
  Save,
  X,
  CheckCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface OrderDetailsProps {
  order: Order;
  onBack?: () => void;
  showBackButton?: boolean;
  allowCustomerEdit?: boolean;
  className?: string;
}

export const OrderDetails: React.FC<OrderDetailsProps> = ({
  order,
  onBack,
  showBackButton = true,
  allowCustomerEdit = false,
  className
}) => {
  const { updateCustomerInfo } = useOrder();
  const { toast } = useToast();
  const [isEditingCustomer, setIsEditingCustomer] = useState(false);
  const [customerForm, setCustomerForm] = useState({
    customerName: order.customerName || '',
    customerPhone: order.customerPhone || ''
  });

  const formatDate = (date: Date | string) => {
    return new Intl.DateTimeFormat('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(new Date(date));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(amount);
  };

  const handleCustomerInfoUpdate = async () => {
    setIsEditingCustomer(false);
    try {
      await updateCustomerInfo(order.id, {
        customerName: customerForm.customerName || undefined,
        customerPhone: customerForm.customerPhone || undefined
      });
      toast({
        title: 'อัพเดตข้อมูลลูกค้าสำเร็จ',
        description: 'ข้อมูลลูกค้าถูกอัพเดตเรียบร้อย',
      });
    } catch (error) {
      toast({
        title: 'อัพเดตข้อมูลลูกค้าล้มเหลว',
        description: 'ไม่สามารถอัพเดตข้อมูลลูกค้าได้ กรุณาลองใหม่',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {showBackButton && onBack && (
                <Button variant="ghost" size="sm" onClick={onBack}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  ย้อนกลับ
                </Button>
              )}
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="w-5 h-5" />
                  รายการสั่งซื้ออเดอร์
                </CardTitle>
                <p className="text-sm text-muted-foreground font-mono mt-1">
                  #{order.id}
                </p>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{formatDate(order.timestamp)}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">
                  {Math.floor((new Date().getTime() - new Date(order.timestamp).getTime()) / (1000 * 60))} นาที่แล้ว
                </span>
              </div>
            </div>
             
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">ยอดรวม:</span>
                <span className="font-bold text-lg">{formatCurrency(order.total)}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">รับชำระ:</span>
                <span className="font-medium">{formatCurrency(order.paymentAmount)}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">เงินทอน:</span>
                <span className="font-medium text-green-600">{formatCurrency(order.change)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
 
      {/* Customer Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              ข้อมูลลูกค้า
            </CardTitle>
            
            {allowCustomerEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditingCustomer(!isEditingCustomer)}
              >
                {isEditingCustomer ? (
                  <X className="w-4 h-4 mr-2" />
                ) : (
                  <Edit className="w-4 h-4 mr-2" />
                )}
                {isEditingCustomer ? 'ยกเลิก' : 'แก้ไข'}
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent>
          {isEditingCustomer ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customerName">ชื่อลูกค้า</Label>
                  <Input
                    id="customerName"
                    value={customerForm.customerName}
                    onChange={(e) => setCustomerForm(prev => ({ ...prev, customerName: e.target.value }))}
                    placeholder="กรอกชื่อลูกค้า"
                  />
                </div>
                
                <div>
                  <Label htmlFor="customerPhone">เบอร์โทรศัพท์</Label>
                  <Input
                    id="customerPhone"
                    value={customerForm.customerPhone}
                    onChange={(e) => setCustomerForm(prev => ({ ...prev, customerPhone: e.target.value }))}
                    placeholder="กรอกเบอร์โทรศัพท์"
                  />
                </div>
              </div>
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsEditingCustomer(false)}>
                  ยกเลิก
                </Button>
                <Button onClick={handleCustomerInfoUpdate}>
                  <Save className="w-4 h-4 mr-2" />
                  บันทึก
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {(order.customerName || (order as any).customerInfo?.name) ? (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span>{order.customerName || (order as any).customerInfo?.name}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="w-4 h-4" />
                  <span>ไม่ระบุชื่อ</span>
                </div>
              )}
              
              {(order.customerPhone || (order as any).customerInfo?.phone) ? (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span>{order.customerPhone || (order as any).customerInfo?.phone}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <span>ไม่ระบุเบอร์โทรศัพท์</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
 
      {/* Order Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            รายการสินค้า ({order.items.length} รายการ)
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <ScrollArea className="h-[300px]">
            <div className="space-y-3">
              {order.items.map((item, index) => (
                <div key={item.id}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                        <span className="text-sm font-medium">{item.quantity}</span>
                      </div>
                      <div>
                        <h4 className="font-medium">{item.menuItem?.name || 'สินค้า'}</h4>
                        <p className="text-sm text-muted-foreground">
                          {formatCurrency(item.price)} ต่อชิ้น
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-medium">
                        {formatCurrency(item.price * item.quantity)}
                      </div>
                    </div>
                  </div>
                   
                  {index < order.items.length - 1 && (
                    <Separator className="mt-3" />
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
          
          <Separator className="my-4" />
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>ยอดรวมสินค้า:</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
            
            <div className="flex justify-between text-sm">
              <span>รับชำระ:</span>
              <span>{formatCurrency(order.paymentAmount)}</span>
            </div>
            
            <div className="flex justify-between text-sm text-green-600">
              <span>เงินทอน:</span>
              <span>{formatCurrency(order.change)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OrderDetails;