# CartContext Implementation Plan

## Overview
Move the payment state management from the Cart component to a centralized CartContext to improve code organization and reusability.

## CartContext Structure

### State to Manage:
1. `isPaymentDialogOpen`: Boolean to control dialog visibility
2. `paymentAmount`: Number to store the amount entered by customer

### Computed Values:
1. `change`: Calculated change (paymentAmount - total)
2. `isPaymentSufficient`: Boolean to check if payment covers total
3. `remainingAmount`: Amount still needed if payment is insufficient

### Functions to Provide:
1. `openPaymentDialog()`: Opens dialog and resets payment amount
2. `closePaymentDialog()`: Closes dialog and resets payment amount
3. `setPaymentAmount(amount: number)`: Updates payment amount with validation
4. `confirmPayment()`: Handles payment confirmation logic

## Implementation Details

### CartContext.tsx Structure:
```tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CartItem } from '@/types';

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

export const PaymentProvider: React.FC<{ children: ReactNode; total: number }> = ({ children, total }) => {
  // State and implementation here
};
```

### Integration Points:

1. **App.tsx**: Wrap the Index component with PaymentProvider
2. **Cart.tsx**: 
   - Remove local payment state
   - Use usePayment hook instead
   - Pass total to PaymentProvider
3. **Index.tsx**: 
   - Wrap Cart component with PaymentProvider
   - Pass total calculated from cart items

## Benefits:
1. **Separation of Concerns**: Payment logic separated from UI
2. **Reusability**: Payment state can be used by other components
3. **Testability**: Easier to test payment logic in isolation
4. **Maintainability**: Centralized state management

## Migration Steps:
1. Create CartContext with payment state management
2. Update App.tsx to include PaymentProvider
3. Refactor Cart.tsx to use usePayment hook
4. Update Index.tsx to provide total to PaymentProvider
5. Test the refactored implementation