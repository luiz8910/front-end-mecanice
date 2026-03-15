import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { fetchNotifications } from "@/api/events";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import type { Notification } from "@/types";

function getRoleTitle(role: string | null) {
  if (role === "mechanic") {
    return "Portal da oficina";
  }

  return "Portal do vendedor";
}

function getRoleBadge(role: string | null, shopId: number | null) {
  if (role === "mechanic") {
    return shopId ? `Oficina #${shopId}` : "Oficina vinculada";
  }

  return shopId ? `Loja #${shopId}` : "Loja vinculada";
}

export default function Topbar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    fetchNotifications().then((items) => {
      setNotifications(items);
      setUnreadCount(items.filter((item) => !item.read).length);
    });
  }, []);

  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b bg-card px-6">
      <div className="flex flex-1 items-center gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">{getRoleTitle(role)}</h2>
          <p className="text-xs text-muted-foreground">Fluxo browser-first de cotação</p>
        </div>
        <Badge variant="outline">{getRoleBadge(role, user?.shop_id ?? null)}</Badge>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                {unreadCount}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <div className="px-3 py-2 text-sm font-semibold">Notificações</div>
          <DropdownMenuSeparator />
          {notifications.length === 0 ? (
            <div className="px-3 py-4 text-center text-sm text-muted-foreground">Nenhuma notificação</div>
          ) : (
            notifications.slice(0, 5).map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className="flex cursor-pointer flex-col items-start gap-1"
                onClick={() => {
                  if (notification.thread_id) {
                    navigate(`/threads/${notification.thread_id}`);
                  }
                }}
              >
                <div className="flex items-center gap-2">
                  {!notification.read && <span className="h-2 w-2 rounded-full bg-accent animate-pulse-dot" />}
                  <span className="text-sm font-medium">{notification.title}</span>
                </div>
                <span className="text-xs text-muted-foreground">{notification.message}</span>
              </DropdownMenuItem>
            ))
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem className="justify-center text-center text-sm" onClick={() => navigate("/notifications")}>
            Ver todas
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
              {user?.name?.charAt(0) || "U"}
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <div className="px-3 py-2">
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate("/profile")}>Perfil</DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate("/settings")}>Configurações</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout} className="text-destructive">Sair</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
