"use client";

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import ThemeProvider from "./components/ThemeProvider";
import { AuthProvider } from "./hooks/useAuth";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleGate from "./components/RoleGate";
import AuthPage from "./client-pages/Auth";
import Home from "./client-pages/Home";
import CalendarPage from "./client-pages/Calendar";
import Schedule from "./client-pages/Schedule";
import Exams from "./client-pages/Exams";
import Meal from "./client-pages/Meal";
import MealTransfer from "./client-pages/MealTransfer";
import Library from "./client-pages/Library";
import Resources from "./client-pages/Resources";
import Tickets from "./client-pages/Tickets";
import WardenTickets from "./client-pages/WardenTickets";
import ServicesTickets from "./client-pages/ServicesTickets";
import WarehouseRequests from "./client-pages/WarehouseRequests";
import SecretaryComplaints from "./client-pages/SecretaryComplaints";
import Profile from "./client-pages/Profile";
import ContactPage from "./client-pages/Contact";
import QualityControl from "./client-pages/QualityControl";
import Admin from "./client-pages/Admin";
import AdminTicketsDashboard from "./client-pages/AdminTicketsDashboard";
import ScanMeal from "./client-pages/ScanMeal";
import CouncilLockerReceipts from "./client-pages/CouncilLockerReceipts";
import KnowledgeBase from "./client-pages/KnowledgeBase";
import QualityControlV2 from "./client-pages/QualityControlV2";
import DormInspection from "./client-pages/DormInspection";
import LockerV2 from "./client-pages/LockerV2";
import NotFound from "./client-pages/NotFound";
import StudentServices from "./client-pages/StudentServices";
import Surveys from "./client-pages/Surveys";
import AccessManagement from "./client-pages/AccessManagement";
import StudentVoice from "./client-pages/StudentVoice";
import CouncilPortal from "./client-pages/CouncilPortal";
import CouncilDetail from "./client-pages/CouncilDetail";
import StudentCommunication from "./client-pages/StudentCommunication";

const queryClient = new QueryClient();

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <BrowserRouter>
        <AuthProvider>
          <ThemeProvider>
            <div className="font-vazir" dir="rtl">
              <Toaster />
              <Sonner />
              <Routes>
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/" element={<Layout><Home /></Layout>} />
                <Route path="/calendar" element={<Layout><RoleGate permission="student.use"><CalendarPage /></RoleGate></Layout>} />
                <Route path="/library" element={<Layout><RoleGate permission="student.use"><Library /></RoleGate></Layout>} />
                <Route path="/schedule" element={<Layout><RoleGate permission="student.use"><Schedule /></RoleGate></Layout>} />
                <Route path="/exams" element={<Layout><RoleGate permission="student.use"><Exams /></RoleGate></Layout>} />
                <Route path="/meal" element={<Layout><RoleGate permission="student.use"><Meal /></RoleGate></Layout>} />
                <Route path="/meal-transfer" element={<Layout><RoleGate permission="student.use"><MealTransfer /></RoleGate></Layout>} />
                <Route path="/resources" element={<Layout><RoleGate permission="student.use"><Resources /></RoleGate></Layout>} />
                <Route path="/tickets" element={<Layout><RoleGate permission="student.use"><Tickets /></RoleGate></Layout>} />
                <Route path="/communication" element={<Layout><RoleGate permission="student.use"><StudentCommunication /></RoleGate></Layout>} />
                <Route path="/student-voice" element={<Layout><RoleGate permission="student.use"><StudentVoice /></RoleGate></Layout>} />
                <Route path="/complaints" element={<Navigate to="/student-voice" replace />} />
                <Route path="/feedback" element={<Navigate to="/student-voice" replace />} />
                <Route path="/suggestions" element={<Navigate to="/student-voice" replace />} />
                <Route path="/kb" element={<Layout><RoleGate permission="student.use"><KnowledgeBase /></RoleGate></Layout>} />
                <Route path="/warden/tickets" element={<Layout><RoleGate permission="tickets.manage"><WardenTickets /></RoleGate></Layout>} />
                <Route path="/services/tickets" element={<Layout><RoleGate permission="tickets.manage"><ServicesTickets /></RoleGate></Layout>} />
                <Route path="/warehouse/requests" element={<Layout><RoleGate permission="warehouse.manage"><WarehouseRequests /></RoleGate></Layout>} />
                <Route path="/secretary/complaints" element={<Layout><RoleGate permission="complaints.manage"><SecretaryComplaints /></RoleGate></Layout>} />
                <Route path="/locker" element={<Navigate to="/locker-v2" replace />} />
                <Route path="/locker-v2" element={<Layout><RoleGate permission="student.use"><LockerV2 /></RoleGate></Layout>} />
                <Route path="/profile" element={<Layout><RoleGate permission="student.use"><Profile /></RoleGate></Layout>} />
                <Route path="/student-services" element={<Layout><RoleGate permissions={["student.use", "dorm.use", "dorm_services.operate", "dorm_services.manage"]}><StudentServices /></RoleGate></Layout>} />
                <Route path="/surveys" element={<Layout><RoleGate permission="student.use"><Surveys /></RoleGate></Layout>} />
                <Route path="/quality-control" element={<Layout><RoleGate permission="quality.manage"><QualityControl /></RoleGate></Layout>} />
                <Route path="/quality-control-v2" element={<Layout><RoleGate permission="administration.manage"><QualityControlV2 /></RoleGate></Layout>} />
                <Route path="/quality-control-dorm" element={<Layout><RoleGate permission="quality.manage"><DormInspection /></RoleGate></Layout>} />
                <Route path="/scan-meal" element={<Layout><RoleGate permission="surveys.manage"><ScanMeal /></RoleGate></Layout>} />
                <Route path="/council/locker-receipts" element={<Layout><RoleGate permission="lockers.manage"><CouncilLockerReceipts /></RoleGate></Layout>} />
                <Route path="/admin" element={<Layout><RoleGate permission="administration.manage"><Admin /></RoleGate></Layout>}/>
                <Route path="/admin/access" element={<Layout><RoleGate permission="roles.manage"><AccessManagement /></RoleGate></Layout>}/>
                <Route path="/admin/tickets-dashboard" element={<Layout><RoleGate permission="administration.manage"><AdminTicketsDashboard /></RoleGate></Layout>}/>
                <Route path="/council" element={<Layout><RoleGate permission="student.use"><CouncilPortal /></RoleGate></Layout>} />
                <Route path="/council/:councilId" element={<Layout><RoleGate permission="student.use"><CouncilDetail /></RoleGate></Layout>} />
                <Route path="/councils/mechanical" element={<Navigate to="/council/mechanical" replace />} />
                <Route path="/councils/electrical-computer" element={<Navigate to="/council/electrical" replace />} />
                <Route path="/councils/chemistry" element={<Navigate to="/council/chemistry" replace />} />
                <Route path="/councils/industrial-materials" element={<Navigate to="/council/industrial" replace />} />
                <Route path="/councils/civil" element={<Navigate to="/council/civil" replace />} />
                <Route path="/councils/basic-sciences" element={<Navigate to="/council/basic" replace />} />
                <Route path="/aminian" element={<Navigate to="/council/aminian" replace />} />
                <Route path="/reyhaneh" element={<Navigate to="/council/reyhaneh" replace />} />
                <Route path="/contact" element={<Layout><ContactPage /></Layout>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </ThemeProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
