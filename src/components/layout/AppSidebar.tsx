import { Bell, ClipboardList, FileText, LogOut, Settings, User, ChevronLeft, Store } from "lucide-react";
import { useMemo, useState } from "react";
import { NavLink } from "@/components/NavLink";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

function getRoleMeta(role: string | null, shopId: number | null) {
  if (role === "mechanic") {
    return {
      shellLabel: "Área da oficina",
      navLabel: "Cotações da oficina",
      navUrl: "/threads",
      navIcon: ClipboardList,
      badgeLabel: shopId ? `Oficina #${shopId}` : "Oficina vinculada",
      accountLabel: "Equipe da oficina",
    };
  }

  return {
    shellLabel: "Área do vendedor",
    navLabel: "Inbox do vendedor",
    navUrl: "/inbox",
    navIcon: Store,
    badgeLabel: shopId ? `Loja #${shopId}` : "Loja vinculada",
    accountLabel: "Conta de vendedor",
  };
}

export default function AppSidebar() {
  const { user, role, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const roleMeta = getRoleMeta(role, user?.shop_id ?? null);

  const navItems = useMemo(() => {
    const primary = role === "mechanic"
      ? [
          { title: roleMeta.navLabel, url: roleMeta.navUrl, icon: roleMeta.navIcon, exact: false },
          { title: "Ordens de Serviço", url: "/service-orders", icon: FileText, exact: false },
        ]
      : [
          { title: roleMeta.navLabel, url: roleMeta.navUrl, icon: roleMeta.navIcon, exact: false },
        ];

    const shared = [
      { title: "Notificações", url: "/notifications", icon: Bell, exact: true },
      { title: "Perfil", url: "/profile", icon: User, exact: true },
      { title: "Configurações", url: "/settings", icon: Settings, exact: true },
    ];

    return [
      ...primary,
      ...shared,
    ];
  }, [role, roleMeta.navIcon, roleMeta.navLabel, roleMeta.navUrl]);

  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-200",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
          M
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <span className="block truncate text-sm font-semibold">Mecanice</span>
            <span className="block truncate text-[10px] text-sidebar-foreground/60">{roleMeta.shellLabel}</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={cn("ml-auto h-7 w-7 text-sidebar-foreground hover:bg-sidebar-accent", collapsed && "ml-0")}
          onClick={() => setCollapsed(!collapsed)}
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
        </Button>
      </div>

      {!collapsed && (
        <div className="border-b border-sidebar-border px-4 py-3">
          <Badge variant="secondary" className="w-fit bg-sidebar-accent text-sidebar-accent-foreground">
            {roleMeta.badgeLabel}
          </Badge>
        </div>
      )}

      <nav className="flex-1 space-y-1 px-2 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.url}
            to={item.url}
            end={item.exact}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              collapsed && "justify-center px-0"
            )}
            activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{item.title}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sidebar-muted text-xs font-medium">
            {user?.name?.charAt(0) || "U"}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">{user?.name}</p>
              <p className="truncate text-[10px] text-sidebar-foreground/60">{roleMeta.accountLabel}</p>
            </div>
          )}
          {!collapsed && (
            <Button variant="ghost" size="icon" className="h-7 w-7 text-sidebar-foreground hover:bg-sidebar-accent" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </aside>
  );
}
