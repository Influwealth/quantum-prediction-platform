import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Settings2,
  Zap,
} from "lucide-react";
import { useState } from "react";

interface NavItem {
  label: string;
  icon: React.ReactNode;
  to: string;
  ocid: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
    to: "/dashboard",
    ocid: "nav.dashboard.link",
  },
  {
    label: "Analytics",
    icon: <BarChart3 className="h-4 w-4" />,
    to: "/analytics",
    ocid: "nav.analytics.link",
  },
  {
    label: "Admin",
    icon: <Settings2 className="h-4 w-4" />,
    to: "/admin",
    ocid: "nav.admin.link",
  },
];

interface SidebarProps {
  onClose?: () => void;
  isMobile?: boolean;
}

export default function Sidebar({ onClose, isMobile = false }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const isActive = (to: string) => currentPath.startsWith(to);

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-sidebar border-r border-sidebar-border transition-all duration-300",
        collapsed && !isMobile ? "w-16" : "w-64",
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          "flex items-center gap-3 p-4 border-b border-sidebar-border",
          collapsed && !isMobile && "justify-center px-0",
        )}
      >
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center glow-primary">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-primary rounded-full pulse-subtle" />
        </div>
        {(!collapsed || isMobile) && (
          <div className="min-w-0">
            <p className="text-sm font-bold font-display text-sidebar-foreground truncate text-glow">
              Quantum
            </p>
            <p className="text-xs text-sidebar-accent-foreground truncate">
              Prediction Platform
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              data-ocid={item.ocid}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                collapsed && !isMobile && "justify-center px-0",
                active
                  ? "bg-primary/15 text-primary border border-primary/25 glow-primary"
                  : "text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground",
              )}
              title={collapsed && !isMobile ? item.label : undefined}
              aria-current={active ? "page" : undefined}
            >
              <span className={cn("flex-shrink-0", active && "text-primary")}>
                {item.icon}
              </span>
              {(!collapsed || isMobile) && (
                <span className="truncate">{item.label}</span>
              )}
              {active && !collapsed && !isMobile && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}

        <Separator className="my-2 opacity-30" />

        {(!collapsed || isMobile) && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/30">
            <Activity className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs text-muted-foreground">
              Live updates active
            </span>
            <span className="ml-auto w-2 h-2 bg-primary rounded-full pulse-subtle" />
          </div>
        )}
      </nav>

      {!isMobile && (
        <div className="p-3 border-t border-sidebar-border">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-ocid="sidebar.collapse_button"
            className={cn(
              "w-full text-sidebar-accent-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent",
              collapsed && "justify-center px-0",
            )}
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 mr-1" />
                <span className="text-xs">Collapse</span>
              </>
            )}
          </Button>
        </div>
      )}
    </aside>
  );
}
