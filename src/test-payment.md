# Payment Functionality Test Guide

## Architecture Update
The payment functionality has been refactored to use a centralized CartContext for state management. This improves code organization and makes the payment logic reusable across components.

## How to Test the Payment Feature

1. **Open the application** at http://localhost:8081/

2. **Add items to cart**:
   - Click on any smoothie items to add them to the cart
   - Verify the total amount is calculated correctly

3. **Test the payment dialog**:
   - Click the "ชำระเงิน" (Payment) button
   - Verify the dialog opens with the correct total amount displayed

4. **Test payment amount input**:
   - Enter an amount less than the total
   - Verify error message appears showing additional amount needed
   - Verify the confirm button is disabled
   - Verify the display shows red color for insufficient payment

5. **Test sufficient payment**:
   - Enter an amount equal to or greater than the total
   - Verify the change is calculated correctly
   - Verify the display shows green color for sufficient payment
   - Verify the confirm button is enabled

6. **Test payment confirmation**:
   - Click "ยืนยันการชำระเงิน" (Confirm Payment)
   - Verify the success message shows payment details
   - Verify the cart is cleared after successful payment

7. **Test payment cancellation**:
   - Add items to cart again
   - Open payment dialog and enter some amount
   - Click "ยกเลิก" (Cancel)
   - Verify the dialog closes and cart items remain unchanged

## Expected Behavior

- **Input Validation**: Non-numeric and negative inputs should be converted to 0
- **Real-time Calculation**: Change should update as you type
- **Visual Feedback**: Colors should change based on payment sufficiency
- **Error Messages**: Clear Thai language messages for insufficient payment
- **Success Messages**: Should include total, payment amount, and change
- **Context Management**: Payment state is now managed centrally in CartContext

## Context Implementation Benefits

1. **Separation of Concerns**: Payment logic is separated from UI components
2. **Reusability**: Payment state can be used by other components if needed
3. **Testability**: Payment logic can be tested independently
4. **Maintainability**: Centralized state management is easier to maintain

## Edge Cases to Test

1. **Exact Payment**: Enter amount exactly equal to total (change should be ฿0)
2. **Large Amounts**: Test with large payment amounts
3. **Decimal Values**: Test with decimal payment amounts
4. **Empty Input**: Test with empty input field
5. **Zero Payment**: Test with 0 as payment amount