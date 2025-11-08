import React, { createContext, useContext, useState, ReactNode } from 'react';

interface PaymentContextType {
  isPaymentDialogOpen: boolean;
  paymentAmount: number;
  change: number;
  isPaymentSufficient: boolean;
  remainingAmount: number;
  openPaymentDialog: () => void;
  closePaymentDialog: () => void;
  setPaymentAmount: (amount: number) => void;
  confirmPayment: (onCheckout: (paymentDetails?: { amount: number; change: number }) => void) => void;
}

const PaymentContext = createContext<PaymentContextType | undefined>(undefined);

export const usePayment = () => {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error('usePayment must be used within a PaymentProvider');
  }
  return context;
};

interface PaymentProviderProps {
  children: ReactNode;
  total: number;
}

export const PaymentProvider: React.FC<PaymentProviderProps> = ({ children, total }) => {
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [paymentAmount, setPaymentAmountState] = useState<number>(0);

  const change = Math.max(0, paymentAmount - total);
  const isPaymentSufficient = paymentAmount >= total && paymentAmount > 0;
  const remainingAmount = Math.max(0, total - paymentAmount);

  const openPaymentDialog = () => {
    setIsPaymentDialogOpen(true);
    setPaymentAmountState(0);
  };

  const closePaymentDialog = () => {
    setIsPaymentDialogOpen(false);
    setPaymentAmountState(0);
  };

  const setPaymentAmount = (amount: number) => {
    if (isNaN(amount) || amount < 0) {
      setPaymentAmountState(0);
      return;
    }
    setPaymentAmountState(amount);
  };

  const confirmPayment = (onCheckout: (paymentDetails?: { amount: number; change: number }) => void) => {
    if (isPaymentSufficient) {
      onCheckout({
        amount: paymentAmount,
        change: change
      });
      closePaymentDialog();
    }
  };

  const value: PaymentContextType = {
    isPaymentDialogOpen,
    paymentAmount,
    change,
    isPaymentSufficient,
    remainingAmount,
    openPaymentDialog,
    closePaymentDialog,
    setPaymentAmount,
    confirmPayment
  };

  return (
    <PaymentContext.Provider value={value}>
      {children}
    </PaymentContext.Provider>
  );
};