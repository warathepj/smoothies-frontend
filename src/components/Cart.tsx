import { CartItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePayment } from '@/contexts/CartContext';
import { useOrder } from '@/contexts/OrderContext';
import { useSell } from '@/contexts/SellContext';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { ReceiptDialog } from './ReceiptDialog';

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onCheckout: (paymentDetails?: { amount: number; change: number }) => void;
  enableOrderCreation?: boolean;
}

export const Cart = ({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  enableOrderCreation = true
}: CartProps) => {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { createOrder, createOrderLocal, paymentConfirmation } = useOrder();
  const {
    submitSell,
    isProcessing: isSellProcessing,
    isSavingToDatabase,
    error: sellError,
    databaseError,
    showReceiptDialog,
    receiptOrderId,
    hideReceipt
  } = useSell();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [showCustomerInfo, setShowCustomerInfo] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const {
    isPaymentDialogOpen,
    paymentAmount,
    change,
    isPaymentSufficient,
    remainingAmount,
    openPaymentDialog,
    closePaymentDialog,
    setPaymentAmount,
    confirmPayment
  } = usePayment();

  const handlePaymentClick = () => {
    openPaymentDialog();
  };

  const handleConfirmPayment = async () => {
    console.log('🔘 Cart.handleConfirmPayment - Starting payment confirmation');
    console.log('📝 Cart.handleConfirmPayment - Payment data:', {
      items,
      total,
      paymentAmount,
      change,
      customerName,
      customerPhone,
      enableOrderCreation
    });

    // Log detailed item information
    console.log('📋 Cart.handleConfirmPayment - Detailed cart items:');
    items.forEach((item, index) => {
      console.log(`  Item ${index + 1}:`, {
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      });
    });

    if (enableOrderCreation) {
      try {
        console.log('📤 Cart.handleConfirmPayment - Submitting sell data to SellContext...');
        
        // Submit sell data to SellContext instead of OrderContext
        submitSell({
          items,
          total,
          paymentAmount,
          change,
          customerName: customerName || undefined,
          customerPhone: customerPhone || undefined
        });
        
        console.log('✅ Cart.handleConfirmPayment - Sell data submitted successfully');
        
        // Call the original checkout handler
        onCheckout({
          amount: paymentAmount,
          change: change
        });
        
        // Show success notification
        toast({
          title: "การชำระเงินสำเร็จ!",
          description: "ทำการขอบคุณลูกค้า",
        });
        
        // Close payment dialog after successful payment
        closePaymentDialog();
        
        // Redirect to home page after successful payment
        navigate('/');
        
        console.log('🔄 Cart.handleConfirmPayment - Resetting customer form');
        // Reset customer info form
        setCustomerName('');
        setCustomerPhone('');
        setShowCustomerInfo(false);
      } catch (error) {
        console.error('💥 Cart.handleConfirmPayment - Failed to submit sell data:', error);
        console.error('💥 Cart.handleConfirmPayment - Error details:', {
          message: error.message,
          stack: error.stack,
          name: error.name
        });
        // Error handling is done in the SellContext
      }
    } else {
      console.log('⚠️ Cart.handleConfirmPayment - Order creation disabled, using fallback');
      // Fallback to original behavior if order creation is disabled
      confirmPayment(onCheckout);
    }
  };

  // Show success notification when payment is confirmed
  useEffect(() => {
    if (paymentConfirmation.lastConfirmedOrder) {
      toast({
        title: "✅ การชำระเงินสำเร็จ!",
        description: `ออเดอร์ #${paymentConfirmation.lastConfirmedOrder.id} ยอดรวม ฿${total}`,
      });
    }
  }, [paymentConfirmation.lastConfirmedOrder, total, toast]);

  // Show error notification when payment fails
  useEffect(() => {
    if (paymentConfirmation.error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: paymentConfirmation.error,
        variant: "destructive"
      });
    }
  }, [paymentConfirmation.error, toast]);

  // Show error notification when sell fails
  useEffect(() => {
    if (sellError) {
      toast({
        title: "เกิดข้อผิดพลาดในการขาย",
        description: sellError,
        variant: "destructive"
      });
    }
  }, [sellError, toast]);

  // Show error notification when database save fails
  useEffect(() => {
    if (databaseError) {
      toast({
        title: "เกิดข้อผิดพลาดในการบันทึกลงฐานข้อมูล",
        description: databaseError,
        variant: "destructive"
      });
    }
  }, [databaseError, toast]);

  const handlePaymentAmountChange = (value: string) => {
    const amount = Number(value);
    setPaymentAmount(amount);
  };

  return (
    <Card className="h-full border-2 shadow-xl">
      <CardHeader className="bg-gradient-to-r from-primary to-secondary text-white pb-4">
        <CardTitle className="flex items-center gap-2 text-xl">
          <ShoppingCart className="w-6 h-6" />
          รายการขาย
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 flex flex-col h-[calc(100%-80px)]">
        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>ยังไม่มีรายการ</p>
            </div>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 -mx-4 px-4">
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm truncate">{item.name}</h4>
                      <p className="text-primary font-bold">฿{item.price}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 rounded-full"
                        onClick={() =>
                          onUpdateQuantity(item.id, Math.max(0, item.quantity - 1))
                        }
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-8 text-center font-bold">{item.quantity}</span>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 rounded-full"
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        className="h-8 w-8 rounded-full"
                        onClick={() => onRemoveItem(item.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="mt-4 pt-4 border-t space-y-3">
              <div className="flex justify-between items-center text-2xl font-bold">
                <span>รวมทั้งหมด</span>
                <span className="text-primary">฿{total}</span>
              </div>
              <Button
                onClick={handlePaymentClick}
                className="w-full h-12 text-lg rounded-full shadow-lg hover:shadow-xl transition-all"
                size="lg"
              >
                ชำระเงิน
              </Button>
            </div>
          </>
        )}
      </CardContent>
      
      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={closePaymentDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>ชำระเงิน</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Total Amount Display */}
            <div className="bg-muted p-4 rounded-lg">
              <Label>ยอดรวมทั้งหมด</Label>
              <div className="text-2xl font-bold text-primary">฿{total}</div>
            </div>
            
            {/* Customer Information Section */}
            {enableOrderCreation && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">ข้อมูลลูกค้า (ไม่ระบุก็ได้)</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowCustomerInfo(!showCustomerInfo)}
                  >
                    {showCustomerInfo ? 'ซ่อน' : 'แสดง'}
                  </Button>
                </div>
                
                {showCustomerInfo && (
                  <div className="space-y-2">
                    <div>
                      <Label htmlFor="customer-name">ชื่อลูกค้า</Label>
                      <Input
                        id="customer-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="กรอกชื่อลูกค้า (ไม่บังคับ)"
                      />
                    </div>
                    <div>
                      <Label htmlFor="customer-phone">เบอร์โทรศัพท์</Label>
                      <Input
                        id="customer-phone"
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="กรอกเบอร์โทรศัพท์ (ไม่บังคับ)"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* Payment Input */}
            <div className="space-y-2">
              <Label htmlFor="payment-amount">จำนวนเงินที่รับชำระ</Label>
              <Input
                id="payment-amount"
                type="number"
                value={paymentAmount || ''}
                onChange={(e) => handlePaymentAmountChange(e.target.value)}
                placeholder="0"
                autoFocus
              />
            </div>
            
            {/* Change Display */}
            {paymentAmount > 0 && (
              <div className={`p-4 rounded-lg border ${isPaymentSufficient ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                <Label>{isPaymentSufficient ? 'เงินทอน' : 'เงินที่ต้องรับเพิ่ม'}</Label>
                <div className={`text-2xl font-bold ${isPaymentSufficient ? 'text-green-600' : 'text-red-600'}`}>
                  ฿{isPaymentSufficient ? change : remainingAmount}
                </div>
              </div>
            )}
            
            {/* Error Message */}
            {paymentAmount > 0 && !isPaymentSufficient && (
              <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg border border-red-200">
                จำนวนเงินไม่เพียงพอ กรุณารับชำระเพิ่มอีก ฿{remainingAmount}
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={closePaymentDialog}>
              ยกเลิก
            </Button>
            <Button
              onClick={handleConfirmPayment}
              disabled={!isPaymentSufficient || paymentConfirmation.isProcessing || isSellProcessing || isSavingToDatabase}
            >
              {paymentConfirmation.isProcessing || isSellProcessing || isSavingToDatabase ? 'กำลังดำเนินการ...' : 'ยืนยันการชำระเงิน'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Receipt Dialog */}
      <ReceiptDialog
        isOpen={showReceiptDialog}
        onClose={hideReceipt}
        orderId={receiptOrderId || ''}
        customerName={customerName}
        customerPhone={customerPhone}
      />
    </Card>
  );
};
