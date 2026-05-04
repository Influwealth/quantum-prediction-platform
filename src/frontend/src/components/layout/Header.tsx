import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useRouterState } from "@tanstack/react-router";
import {
  Bell,
  ChevronRight,
  LogIn,
  LogOut,
  Menu,
  User,
  Zap,
} from "lucide-react";
import { useEffect } from "react";

const ROUTE_LABELS: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/analytics": "Analytics",
  "/admin": "Admin Panel",
};

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const {
    login,
    clear,
    isAuthenticated: iiAuthenticated,
    isLoggingIn: iiLoggingIn,
    identity,
  } = useInternetIdentity();
  const {
    isAuthenticated,
    login: storeLogin,
    logout: storeLogout,
    principal,
    setDisplayName,
  } = useAuthStore();

  useEffect(() => {
    if (iiAuthenticated && identity) {
      const p = identity.getPrincipal().toText();
      storeLogin(p);
      setDisplayName(`${p.slice(0, 8)}...`);
    } else if (!iiAuthenticated) {
      storeLogout();
    }
  }, [iiAuthenticated, identity, storeLogin, storeLogout, setDisplayName]);

  const routeLabel =
    Object.entries(ROUTE_LABELS).find(([key]) =>
      currentPath.startsWith(key),
    )?.[1] ?? "Quantum";

  return (
    <header className="flex items-center gap-3 px-4 h-14 border-b border-border bg-card/80 backdrop-blur-sm flex-shrink-0">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        data-ocid="header.menu_button"
        className="lg:hidden text-muted-foreground hover:text-foreground h-8 w-8"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex items-center gap-2 lg:hidden">
        <div className="w-7 h-7 rounded-md bg-primary/20 border border-primary/40 flex items-center justify-center">
          <Zap className="h-4 w-4 text-primary" />
        </div>
        <span className="text-sm font-bold font-display text-glow">
          Quantum
        </span>
      </div>

      <nav
        className="hidden lg:flex items-center gap-1.5 text-sm"
        aria-label="Breadcrumb"
      >
        <span className="text-muted-foreground">Platform</span>
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-foreground font-medium">{routeLabel}</span>
      </nav>

      <div className="flex-1" />

      <Badge
        variant="outline"
        className="hidden sm:flex items-center gap-1.5 text-xs border-primary/30 text-primary bg-primary/5"
        data-ocid="header.live_badge"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-primary pulse-subtle" />
        Live
      </Badge>

      <Separator
        orientation="vertical"
        className="hidden sm:block h-5 opacity-40"
      />

      <Button
        type="button"
        variant="ghost"
        size="icon"
        data-ocid="header.notifications_button"
        className="h-8 w-8 text-muted-foreground hover:text-foreground relative"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-primary rounded-full" />
      </Button>

      {isAuthenticated ? (
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-muted/40 border border-border">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
              <User className="h-3.5 w-3.5 text-primary" />
            </div>
            <span
              className="text-xs text-muted-foreground font-mono"
              data-ocid="header.principal_label"
            >
              {principal?.slice(0, 8)}...
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-ocid="header.logout_button"
            className="h-8 text-muted-foreground hover:text-foreground text-xs"
            onClick={() => clear()}
          >
            <LogOut className="h-3.5 w-3.5 mr-1" />
            <span className="hidden sm:inline">Sign Out</span>
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-ocid="header.login_button"
          className={cn(
            "h-8 text-xs border-primary/40 text-primary hover:bg-primary/10 hover:border-primary/60",
            iiLoggingIn && "opacity-70 cursor-not-allowed",
          )}
          onClick={() => !iiLoggingIn && login()}
          disabled={iiLoggingIn}
        >
          <LogIn className="h-3.5 w-3.5 mr-1" />
          {iiLoggingIn ? "Connecting..." : "Sign In"}
        </Button>
      )}
    </header>
  );
}
