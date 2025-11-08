import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { OrderProvider } from "@/contexts/OrderContext";
import { OrderItemProvider } from "@/contexts/OrderItemContext";
import { MenuProvider } from "@/contexts/MenuContext";
import { SellProvider } from "@/contexts/SellContext";
import Index from "./pages/Index";
import Admin from "./pages/Admin";
import OrderManagement from "./pages/OrderManagement";
import JSONPage from "./pages/JSONPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={
            <MenuProvider>
              <OrderProvider>
                <OrderItemProvider>
                  <SellProvider>
                    <Index />
                  </SellProvider>
                </OrderItemProvider>
              </OrderProvider>
            </MenuProvider>
          } />
          <Route path="/admin" element={
            <MenuProvider>
              <OrderProvider>
                <OrderItemProvider>
                  <Admin />
                </OrderItemProvider>
              </OrderProvider>
            </MenuProvider>
          } />
          <Route path="/admin/orders" element={
            <MenuProvider>
              <OrderProvider>
                <OrderItemProvider>
                  <OrderManagement />
                </OrderItemProvider>
              </OrderProvider>
            </MenuProvider>
          } />
          <Route path="/admin/menu" element={
            <MenuProvider>
              <OrderProvider>
                <OrderItemProvider>
                  <Admin />
                </OrderItemProvider>
              </OrderProvider>
            </MenuProvider>
          } />
          <Route path="/json" element={
            <MenuProvider>
              <OrderProvider>
                <OrderItemProvider>
                  <SellProvider>
                    <JSONPage />
                  </SellProvider>
                </OrderItemProvider>
              </OrderProvider>
            </MenuProvider>
          } />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
