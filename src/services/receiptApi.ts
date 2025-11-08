const API_BASE_URL = 'http://localhost:3001';

export interface ReceiptRequest {
  orderId: string;
  customerName?: string;
  customerPhone?: string;
}

export interface ReceiptResponse {
  success: boolean;
  data?: {
    htmlContent: string;
    orderId: string;
    shortReceiptNumber: string;
    fileName: string;
  };
  error?: string;
  status?: number;
}

export const receiptApi = {
  /**
   * Generate an HTML receipt for an order
   */
  async generateReceipt(request: ReceiptRequest): Promise<ReceiptResponse> {
    try {
      console.log('📄 receiptApi.generateReceipt - Generating receipt for order:', request.orderId);
      
      const response = await fetch(`${API_BASE_URL}/receipt/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      const data = await response.json();
      
      if (!response.ok || !data.success) {
        console.error('❌ receiptApi.generateReceipt - Failed to generate receipt:', data.error);
        return {
          success: false,
          error: data.error || 'Failed to generate receipt',
          status: response.status
        };
      }

      console.log('✅ receiptApi.generateReceipt - Receipt generated successfully');
      return data;
    } catch (error) {
      console.error('💥 receiptApi.generateReceipt - Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred'
      };
    }
  },

  /**
   * Download an HTML receipt for an order
   */
  async downloadReceipt(orderId: string): Promise<string | null> {
    try {
      console.log('📄 receiptApi.downloadReceipt - Downloading receipt for order:', orderId);
      
      const response = await fetch(`${API_BASE_URL}/receipt/download/${orderId}`, {
        method: 'GET',
      });

      if (!response.ok) {
        console.error('❌ receiptApi.downloadReceipt - Failed to download receipt:', response.statusText);
        return null;
      }

      console.log('✅ receiptApi.downloadReceipt - Receipt downloaded successfully');
      return await response.text();
    } catch (error) {
      console.error('💥 receiptApi.downloadReceipt - Error:', error);
      return null;
    }
  },

  /**
   * Create HTML blob from content
   */
  createHtmlBlob(htmlContent: string): Blob {
    try {
      return new Blob([htmlContent], { type: 'text/html; charset=utf-8' });
    } catch (error) {
      console.error('💥 receiptApi.createHtmlBlob - Error creating HTML blob:', error);
      throw new Error('Failed to create HTML blob');
    }
  },

  /**
   * Create object URL from HTML content
   */
  createHtmlUrl(htmlContent: string): string {
    try {
      const blob = this.createHtmlBlob(htmlContent);
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error('💥 receiptApi.createHtmlUrl - Error creating HTML URL:', error);
      throw new Error('Failed to create HTML URL');
    }
  },

  /**
   * Open HTML receipt in new window
   */
  openHtmlReceipt(htmlContent: string): void {
    try {
      const newWindow = window.open('', '_blank');
      if (newWindow) {
        newWindow.document.write(htmlContent);
        newWindow.document.close();
        console.log('✅ receiptApi.openHtmlReceipt - HTML receipt opened successfully');
      } else {
        console.error('❌ receiptApi.openHtmlReceipt - Failed to open new window');
      }
    } catch (error) {
      console.error('💥 receiptApi.openHtmlReceipt - Error opening HTML receipt:', error);
    }
  },

  /**
   * Download HTML file
   */
  downloadHtmlFile(htmlContent: string, fileName: string): void {
    try {
      const blob = this.createHtmlBlob(htmlContent);
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the object URL
      URL.revokeObjectURL(url);
      
      console.log('✅ receiptApi.downloadHtmlFile - HTML file downloaded successfully');
    } catch (error) {
      console.error('💥 receiptApi.downloadHtmlFile - Error downloading HTML file:', error);
    }
  }
};