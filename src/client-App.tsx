"use client";

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DirectionProvider } from "@radix-ui/react-direction";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import DormLayout from "./components/DormLayout";
import ThemeProvider from "./components/ThemeProvider";
import { AuthProvider } from "./hooks/useAuth";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleGate from "./components/RoleGate";
import AuthPage from "./client-pages/Auth";
import DormInspection from "./client-pages/DormInspection";
import DormRoomManagement from "./client-pages/DormRoomManagement";

const queryClient = new QueryClient();
function Layout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute><DormLayout>{children}</DormLayout></ProtectedRoute>;
}
export default function App() {
  return <QueryClientProvider client={queryClient}><DirectionProvider dir="rtl"><TooltipProvider><BrowserRouter><AuthProvider><ThemeProvider>
    <div className="font-vazir" dir="rtl"><Toaster /><Sonner /><Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/" element={<Layout><RoleGate permission="quality.manage"><DormInspection /></RoleGate></Layout>} />
      <Route path="/rooms" element={<Layout><RoleGate role="admin"><DormRoomManagement /></RoleGate></Layout>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></div>
  </ThemeProvider></AuthProvider></BrowserRouter></TooltipProvider></DirectionProvider></QueryClientProvider>;
}
