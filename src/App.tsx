import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppLayout from "@/components/layout/AppLayout";
import LoginPage from "@/pages/Login";
import MechanicLoginPage from "@/pages/MechanicLogin";
import InboxPage from "@/pages/Inbox";
import QuoteDetailPage from "@/pages/QuoteDetail";
import MechanicThreadsPage from "@/pages/MechanicThreads";
import ThreadDetailPage from "@/pages/ThreadDetail";
import ThreadComparisonPage from "@/pages/ThreadComparison";
import MechanicServiceOrdersPage from "@/pages/MechanicServiceOrders";
import MechanicServiceOrderDetailPage from "@/pages/MechanicServiceOrderDetail";
import NotificationsPage from "@/pages/Notifications";
import ProfilePage from "@/pages/Profile";
import SettingsPage from "@/pages/Settings";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

function HomeRedirect() {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role === "mechanic") {
    return <Navigate to="/threads" replace />;
  }

  return <Navigate to="/inbox" replace />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/seller/login" element={<LoginPage />} />
            <Route path="/mechanic/login" element={<MechanicLoginPage />} />
            <Route path="/" element={<HomeRedirect />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/index" element={<HomeRedirect />} />
                <Route path="/inbox" element={<InboxPage />} />
                <Route path="/quotes/:inboxItemId" element={<QuoteDetailPage />} />
                <Route path="/threads" element={<MechanicThreadsPage />} />
                <Route path="/threads/:threadId" element={<ThreadDetailPage />} />
                <Route path="/threads/:threadId/comparison" element={<ThreadComparisonPage />} />
                <Route path="/service-orders" element={<MechanicServiceOrdersPage />} />
                <Route path="/service-orders/:serviceOrderId" element={<MechanicServiceOrderDetailPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
