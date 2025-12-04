import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Search, 
  Map, 
  Camera, 
  Database, 
  Menu,
  Terminal,
  Activity,
  Bell,
  Shield,
  User,
  Brain
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { notify } from "@/components/Notifications";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = [
    { name: "Painel de Controle", path: "/", icon: LayoutDashboard },
    { name: "Busca OSINT", path: "/osint", icon: Search },
    { name: "Busca de CPF", path: "/cpf", icon: User },
    { name: "Rastreio Geográfico", path: "/tracking", icon: Map },
    { name: "Banco de Dados", path: "/data", icon: Database },
    { name: "Captura Forense", path: "/forensic", icon: Shield },
    { name: "Gerenciar Capturas", path: "/capture-manager", icon: Terminal },
    { name: "Visualizar Capturas", path: "/capture-viewer", icon: Camera },
    { name: "Painel Admin", path: "/admin", icon: Shield },
    { name: "Dashboard de Agentes", path: "/agents-dashboard", icon: Brain },
    { name: "Visualizar Vídeos", path: "/videos", icon: Camera },
  ];

  const showNotification = () => {
    notify("STATUS DO SISTEMA", "Todos os módulos operacionais. Nenhuma intrusão detectada na rede segura.", "system");
  };

  const NavContent = () => (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      <div className="p-6 border-b border-sidebar-border flex items-center gap-3">
        <div className="w-8 h-8 bg-primary/20 border border-primary flex items-center justify-center">
          <Terminal className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wider text-primary">HI SPY</h1>
          <p className="text-xs text-muted-foreground tracking-widest">V.2.1.0 PT-BR</p>
        </div>
      </div>

      <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        <div className="mb-4 px-3">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Módulos</p>
        </div>
        {navItems.map((item) => {
          const isActive = location === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2 text-sm font-medium transition-all cursor-pointer group relative overflow-hidden",
                  isActive 
                    ? "text-primary bg-primary/10 border-l-2 border-primary" 
                    : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
                )}
              >
                <item.icon className={cn("w-4 h-4", isActive && "animate-pulse")} />
                {item.name}
                {isActive && (
                  <div className="absolute right-2 w-1.5 h-1.5 bg-primary rounded-full animate-ping" />
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-sidebar-border bg-sidebar-accent/20">
        <div className="flex items-center gap-3 mb-2">
          <Activity className="w-4 h-4 text-destructive animate-pulse" />
          <span className="text-xs font-mono text-destructive">MONITORAMENTO DO SISTEMA</span>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>CPU</span>
            <span>45%</span>
          </div>
          <div className="h-1 w-full bg-muted overflow-hidden">
            <div className="h-full bg-primary w-[45%]" />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>MEM</span>
            <span>62%</span>
          </div>
          <div className="h-1 w-full bg-muted overflow-hidden">
            <div className="h-full bg-destructive w-[62%]" />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground selection:bg-primary/30 selection:text-primary">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 fixed inset-y-0 z-50">
        <NavContent />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        <SheetContent side="left" className="p-0 w-64 border-r border-sidebar-border bg-sidebar">
          <NavContent />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 flex flex-col min-h-screen relative overflow-hidden">
        {/* Scanline Effect */}
        <div className="scanline fixed inset-0 pointer-events-none z-[100]" />
        
        {/* Header */}
        <header className="h-16 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden text-muted-foreground"
              onClick={() => setIsMobileOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground font-mono">
              <span className="text-primary">root@hispy:~$</span>
              <span className="animate-pulse">_</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="text-primary hover:bg-primary/10 relative" onClick={showNotification}>
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full animate-pulse" />
            </Button>
            
            <div className="flex items-center gap-2 px-3 py-1 bg-destructive/10 border border-destructive/30 rounded-sm">
              <div className="w-2 h-2 bg-destructive rounded-full animate-pulse" />
              <span className="text-xs font-bold text-destructive tracking-wider">AO VIVO</span>
            </div>
            <div className="text-xs text-muted-foreground font-mono hidden sm:block">
              {new Date().toLocaleTimeString()} UTC
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-6 overflow-auto">
          <div className="container max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
