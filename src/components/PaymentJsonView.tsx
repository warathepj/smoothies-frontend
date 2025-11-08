import React, { useState } from 'react';
import { Order } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Code, 
  Copy, 
  Check, 
  ChevronDown, 
  ChevronRight,
  Calendar,
  User,
  DollarSign,
  Package
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PaymentJsonViewProps {
  order: Order;
  className?: string;
}

interface JsonSectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}

const JsonSection: React.FC<JsonSectionProps> = ({ 
  title, 
  icon, 
  children, 
  defaultExpanded = true 
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div className="border border-border rounded-md overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-3 py-2 bg-muted/50 hover:bg-muted/70 flex items-center gap-2 text-sm font-medium transition-colors"
      >
        {isExpanded ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
        {icon}
        <span>{title}</span>
      </button>
      {isExpanded && (
        <div className="p-3 bg-background">
          {children}
        </div>
      )}
    </div>
  );
};

export const PaymentJsonView: React.FC<PaymentJsonViewProps> = ({ 
  order, 
  className 
}) => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  // Format the order data into a clean JSON structure
  const formatOrderData = () => {
    return {
      orderId: order.id,
      timestamp: order.timestamp,
      status: order.status,
      customer: {
        name: order.customerName || null,
        phone: order.customerPhone || null
      },
      payment: {
        total: order.total,
        paymentAmount: order.paymentAmount,
        change: order.change
      },
      items: order.items.map(item => ({
        id: item.id,
        name: item.menuItem?.name || 'สินค้า',
        quantity: item.quantity,
        price: item.price,
        subtotal: item.price * item.quantity
      }))
    };
  };

  const handleCopyToClipboard = async () => {
    try {
      const jsonData = JSON.stringify(formatOrderData(), null, 2);
      await navigator.clipboard.writeText(jsonData);
      setCopied(true);
      toast({
        title: "คัดลอกสำเร็จ",
        description: "ข้อมูล JSON ถูกคัดลอกไปยังคลิปบอร์ดแล้ว",
      });
      
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "คัดลอกล้มเหลว",
        description: "ไม่สามารถคัดลอกข้อมูลได้ กรุณาลองใหม่",
        variant: "destructive",
      });
    }
  };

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

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING': return 'รอดำเนินการ';
      case 'PREPARING': return 'กำลังเตรียม';
      case 'COMPLETED': return 'เสร็จสิ้น';
      case 'CANCELLED': return 'ยกเลิก';
      default: return status;
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Code className="w-5 h-5" />
            ข้อมูลการชำระเงิน (JSON)
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyToClipboard}
            className="flex items-center gap-2"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                คัดลอกแล้ว
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                คัดลอก JSON
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Order Information */}
        <JsonSection 
          title="ข้อมูลออเดอร์" 
          icon={<Package className="w-4 h-4" />}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">รหัสออเดอร์:</span>
              <div className="font-mono font-medium">#{order.id}</div>
            </div>
            <div>
              <span className="text-muted-foreground">สถานะ:</span>
              <div className="font-medium">{getStatusText(order.status)}</div>
            </div>
            <div className="md:col-span-2">
              <span className="text-muted-foreground">วันที่/เวลา:</span>
              <div className="font-medium">{formatDate(order.timestamp)}</div>
            </div>
          </div>
        </JsonSection>

        {/* Customer Information */}
        <JsonSection 
          title="ข้อมูลลูกค้า" 
          icon={<User className="w-4 h-4" />}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">ชื่อ:</span>
              <div className="font-medium">
                {order.customerName || 'ไม่ระบุ'}
              </div>
            </div>
            <div>
              <span className="text-muted-foreground">เบอร์โทรศัพท์:</span>
              <div className="font-medium">
                {order.customerPhone || 'ไม่ระบุ'}
              </div>
            </div>
          </div>
        </JsonSection>

        {/* Payment Information */}
        <JsonSection 
          title="ข้อมูลการชำระเงิน" 
          icon={<DollarSign className="w-4 h-4" />}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">ยอดรวม:</span>
              <div className="font-medium">{formatCurrency(order.total)}</div>
            </div>
            <div>
              <span className="text-muted-foreground">รับชำระ:</span>
              <div className="font-medium">{formatCurrency(order.paymentAmount)}</div>
            </div>
            <div>
              <span className="text-muted-foreground">เงินทอน:</span>
              <div className="font-medium text-green-600">{formatCurrency(order.change)}</div>
            </div>
          </div>
        </JsonSection>

        {/* Order Items */}
        <JsonSection 
          title="รายการสินค้า" 
          icon={<Package className="w-4 h-4" />}
        >
          <div className="space-y-2">
            {order.items.map((item, index) => (
              <div key={item.id} className="border rounded-md p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">{item.menuItem?.name || 'สินค้า'}</div>
                  <div className="font-bold">
                    {formatCurrency(item.price * item.quantity)}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm text-muted-foreground">
                  <div>
                    <span>จำนวน:</span>
                    <span className="ml-1 font-medium text-foreground">{item.quantity}</span>
                  </div>
                  <div>
                    <span>ราคาต่อชิ้น:</span>
                    <span className="ml-1 font-medium text-foreground">{formatCurrency(item.price)}</span>
                  </div>
                  <div>
                    <span>รวม:</span>
                    <span className="ml-1 font-medium text-foreground">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </JsonSection>

        {/* Raw JSON */}
        <JsonSection 
          title="JSON ข้อมูลดิบ" 
          icon={<Code className="w-4 h-4" />}
          defaultExpanded={false}
        >
          <ScrollArea className="h-[300px] w-full border rounded-md">
            <pre className="text-xs p-4 font-mono bg-muted/30">
              <code>{JSON.stringify(formatOrderData(), null, 2)}</code>
            </pre>
          </ScrollArea>
        </JsonSection>
      </CardContent>
    </Card>
  );
};

export default PaymentJsonView;