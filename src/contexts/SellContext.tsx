import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CartItem } from '@/types';
import { orderApi } from '@/services/orderApi';

export interface SellData {
  items: CartItem[];
  total: number;
  paymentAmount: number;
  change: number;
  customerName?: string;
  customerPhone?: string;
  timestamp: string;
}

interface SellContextType {
  currentSell: SellData | null;
  sellHistory: SellData[];
  isProcessing: boolean;
  error: string | null;
  isSavingToDatabase: boolean;
  databaseError: string | null;
  lastSavedOrder: any | null; // Order from database
  showReceiptDialog: boolean;
  receiptOrderId: string | null;
  
  // Functions
  submitSell: (sellData: Omit<SellData, 'timestamp'>) => void;
  saveToDatabase: (sellData: Omit<SellData, 'timestamp'>) => Promise<any>;
  clearCurrentSell: () => void;
  clearError: () => void;
  clearDatabaseError: () => void;
  showReceipt: (orderId: string) => void;
  hideReceipt: () => void;
}

const SellContext = createContext<SellContextType | undefined>(undefined);

export const useSell = () => {
  const context = useContext(SellContext);
  if (!context) {
    throw new Error('useSell must be used within a SellProvider');
  }
  return context;
};

interface SellProviderProps {
  children: ReactNode;
}

export const SellProvider: React.FC<SellProviderProps> = ({ children }) => {
  const [currentSell, setCurrentSell] = useState<SellData | null>(null);
  const [sellHistory, setSellHistory] = useState<SellData[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSavingToDatabase, setIsSavingToDatabase] = useState<boolean>(false);
  const [databaseError, setDatabaseError] = useState<string | null>(null);
  const [lastSavedOrder, setLastSavedOrder] = useState<any | null>(null);
  const [showReceiptDialog, setShowReceiptDialog] = useState<boolean>(false);
  const [receiptOrderId, setReceiptOrderId] = useState<string | null>(null);

  const saveToDatabase = async (sellData: Omit<SellData, 'timestamp'>) => {
    console.log('💾 SellContext.saveToDatabase - Starting database save with data:', sellData);
    
    try {
      setIsSavingToDatabase(true);
      setDatabaseError(null);
      
      // Convert sell data to API format
      const apiOrderData = {
        items: sellData.items.map(item => ({
          menuItemId: item.id,
          quantity: item.quantity,
          price: item.price
        })),
        total: sellData.total,
        paymentAmount: sellData.paymentAmount,
        change: sellData.change,
        customerName: sellData.customerName,
        customerPhone: sellData.customerPhone
      };
      
      console.log('📤 SellContext.saveToDatabase - Sending to API:', apiOrderData);
      
      // Call API to save to database
      const savedOrder = await orderApi.create(apiOrderData);
      
      console.log('📥 SellContext.saveToDatabase - Database response:', savedOrder);
      
      // Update last saved order
      setLastSavedOrder(savedOrder);
      
      console.log('✅ SellContext.saveToDatabase - Order saved to database successfully');
      
      return savedOrder;
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save to database';
      console.error('💥 SellContext.saveToDatabase - Error:', err);
      setDatabaseError(errorMessage);
      throw err; // Re-throw to allow caller to handle
    } finally {
      setIsSavingToDatabase(false);
    }
  };

  const submitSell = async (sellData: Omit<SellData, 'timestamp'>) => {
    console.log('🛒 SellContext.submitSell - Starting sell submission with data:', sellData);
    
    try {
      setIsProcessing(true);
      setError(null);
      
      // Create sell data with timestamp
      const newSell: SellData = {
        ...sellData,
        timestamp: new Date().toISOString()
      };
      
      console.log('📋 SellContext.submitSell - Created sell data:', newSell);
      
      // Update current sell
      setCurrentSell(newSell);
      
      // Add to history
      setSellHistory(prev => [newSell, ...prev]);
      
      // Try to save to database
      try {
        const savedOrder = await saveToDatabase(sellData);
        console.log('✅ SellContext.submitSell - Sell submitted and saved to database successfully');
        
        // Show receipt dialog after successful save
        if (savedOrder) {
          setReceiptOrderId(savedOrder.id);
          setShowReceiptDialog(true);
        }
      } catch (dbError) {
        console.warn('⚠️ SellContext.submitSell - Failed to save to database, but local state updated:', dbError);
        // Continue even if database save fails - local state is still updated
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit sell';
      console.error('💥 SellContext.submitSell - Error:', err);
      setError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const clearCurrentSell = () => {
    setCurrentSell(null);
  };

  const clearError = () => {
    setError(null);
  };

  const clearDatabaseError = () => {
    setDatabaseError(null);
  };

  const showReceipt = (orderId: string) => {
    setReceiptOrderId(orderId);
    setShowReceiptDialog(true);
  };

  const hideReceipt = () => {
    setShowReceiptDialog(false);
    setReceiptOrderId(null);
  };

  const value: SellContextType = {
    currentSell,
    sellHistory,
    isProcessing,
    error,
    isSavingToDatabase,
    databaseError,
    lastSavedOrder,
    showReceiptDialog,
    receiptOrderId,
    submitSell,
    saveToDatabase,
    clearCurrentSell,
    clearError,
    clearDatabaseError,
    showReceipt,
    hideReceipt
  };

  return (
    <SellContext.Provider value={value}>
      {children}
    </SellContext.Provider>
  );
};