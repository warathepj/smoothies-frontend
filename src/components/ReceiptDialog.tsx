import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, Download, Printer, X } from 'lucide-react';
import { receiptApi, type ReceiptResponse } from '@/services/receiptApi';

interface ReceiptDialogProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  customerName?: string;
  customerPhone?: string;
}

export const ReceiptDialog = ({ 
  isOpen, 
  onClose, 
  orderId, 
  customerName, 
  customerPhone 
}: ReceiptDialogProps) => {
  const [receiptData, setReceiptData] = useState<ReceiptResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [htmlUrl, setHtmlUrl] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Generate receipt when dialog opens
  useEffect(() => {
    if (isOpen && orderId) {
      generateReceipt();
    }
  }, [isOpen, orderId]);

  // Clean up HTML URL when dialog closes
  useEffect(() => {
    if (!isOpen && htmlUrl) {
      URL.revokeObjectURL(htmlUrl);
      setHtmlUrl(null);
    }
  }, [isOpen, htmlUrl]);

  const generateReceipt = async () => {
    setIsLoading(true);
    setError(null);
    setReceiptData(null);

    try {
      console.log('📄 ReceiptDialog.generateReceipt - Generating receipt for order:', orderId);
      
      const response = await receiptApi.generateReceipt({
        orderId,
        customerName,
        customerPhone
      });

      if (response.success && response.data) {
        setReceiptData(response);
        
        // Create HTML URL for display
        const url = receiptApi.createHtmlUrl(response.data.htmlContent);
        setHtmlUrl(url);
        
        console.log('✅ ReceiptDialog.generateReceipt - Receipt generated successfully');
      } else {
        setError(response.error || 'Failed to generate receipt');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      console.error('💥 ReceiptDialog.generateReceipt - Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    if (receiptData?.data) {
      try {
        // Open HTML receipt in new window for better print experience
        receiptApi.openHtmlReceipt(receiptData.data.htmlContent);
      } catch (error) {
        console.error('💥 ReceiptDialog.handlePrint - Error printing:', error);
        // Fallback: use iframe
        if (iframeRef.current && htmlUrl) {
          iframeRef.current.contentWindow?.print();
        }
      }
    }
  };

  const handleDownload = () => {
    if (receiptData?.data) {
      receiptApi.downloadHtmlFile(
        receiptData.data.htmlContent,
        receiptData.data.fileName
      );
    }
  };

  const handleClose = () => {
    onClose();
    // Reset state after closing animation
    setTimeout(() => {
      setReceiptData(null);
      setError(null);
    }, 300);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle className="text-xl font-semibold">
            ใบเสร็จ - ออเดอร์ #{orderId}{receiptData?.data?.shortReceiptNumber ? ` (${receiptData.data.shortReceiptNumber})` : ''}
          </DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {isLoading && (
            <div className="flex items-center justify-center h-96">
              <div className="flex flex-col items-center space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">กำลังสร้างใบเสร็จ...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
              <div className="text-red-500 text-center">
                <p className="font-semibold">เกิดข้อผิดพลาด</p>
                <p className="text-sm mt-2">{error}</p>
              </div>
              <Button onClick={generateReceipt} variant="outline">
                ลองใหม่
              </Button>
            </div>
          )}

          {receiptData && htmlUrl && !isLoading && !error && (
            <div className="h-[70vh] w-full">
              <iframe
                ref={iframeRef}
                src={htmlUrl}
                className="w-full h-full border-0"
                title="ใบเสร็จ"
              />
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between pt-4">
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={handleDownload}
              disabled={!receiptData || isLoading}
            >
              <Download className="h-4 w-4 mr-2" />
              ดาวน์โหลด
            </Button>
            <Button
              variant="outline"
              onClick={handlePrint}
              disabled={!receiptData || isLoading}
            >
              <Printer className="h-4 w-4 mr-2" />
              พิมพ์
            </Button>
          </div>
          
          <Button onClick={handleClose}>
            ปิด
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};