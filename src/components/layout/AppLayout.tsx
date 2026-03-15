import { Outlet } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import Topbar from "./Topbar";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export default function AppLayout() {
  const { role } = useAuth();

  return (
    <div className={cn("flex min-h-screen w-full bg-background", role === "mechanic" && "role-theme-mechanic")}>
      <AppSidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
