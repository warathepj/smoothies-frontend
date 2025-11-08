import { useSell } from '@/contexts/SellContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const SellDebugView = () => {
  const {
    currentSell,
    sellHistory,
    isProcessing,
    error,
    isSavingToDatabase,
    databaseError,
    lastSavedOrder,
    clearDatabaseError
  } = useSell();

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          SellContext Debug View
          {isProcessing && <Badge variant="secondary">Processing...</Badge>}
          {isSavingToDatabase && <Badge variant="outline">Saving to Database...</Badge>}
          {error && <Badge variant="destructive">Local Error</Badge>}
          {databaseError && <Badge variant="destructive">Database Error</Badge>}
          {lastSavedOrder && <Badge variant="default" className="bg-green-100 text-green-800">Database Synced</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 font-semibold">Local Error: {error}</p>
          </div>
        )}
        
        {databaseError && (
          <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-orange-600 font-semibold">Database Error: {databaseError}</p>
            <button
              onClick={clearDatabaseError}
              className="mt-2 px-3 py-1 bg-orange-100 text-orange-700 rounded text-sm hover:bg-orange-200"
            >
              Clear Error
            </button>
          </div>
        )}
        
        <div>
          <h3 className="font-semibold mb-2">Current Sell:</h3>
          {currentSell ? (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <pre className="text-sm overflow-auto">
                {JSON.stringify(currentSell, null, 2)}
              </pre>
            </div>
          ) : (
            <p className="text-muted-foreground">No current sell data</p>
          )}
        </div>

        <div>
          <h3 className="font-semibold mb-2">Database Sync Status:</h3>
          {lastSavedOrder ? (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="text-sm space-y-1">
                <p><strong>✅ Last Saved Order ID:</strong> {lastSavedOrder.id}</p>
                <p><strong>Total:</strong> ฿{lastSavedOrder.total}</p>
                <p><strong>Timestamp:</strong> {new Date(lastSavedOrder.timestamp).toLocaleString()}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-blue-600 hover:text-blue-800">View Full Order Details</summary>
                  <pre className="mt-2 text-xs bg-white p-2 rounded border overflow-auto max-h-32">
                    {JSON.stringify(lastSavedOrder, null, 2)}
                  </pre>
                </details>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">No orders saved to database yet</p>
          )}
        </div>

        <div>
          <h3 className="font-semibold mb-2">Sell History ({sellHistory.length}):</h3>
          {sellHistory.length > 0 ? (
            <div className="space-y-2">
              {sellHistory.map((sell, index) => (
                <div key={sell.timestamp} className="p-2 bg-muted rounded-lg">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium">Sell #{index + 1}</span>
                    <span className="text-sm text-muted-foreground">
                      {new Date(sell.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span>Items: {sell.items.length}</span>
                    <span className="ml-4">Total: ฿{sell.total}</span>
                    <span className="ml-4">Payment: ฿{sell.paymentAmount}</span>
                    <span className="ml-4">Change: ฿{sell.change}</span>
                  </div>
                  {sell.customerName && (
                    <div className="text-sm text-muted-foreground">
                      Customer: {sell.customerName} {sell.customerPhone && `(${sell.customerPhone})`}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No sell history</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};