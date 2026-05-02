import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  BookOpen,
  Vote,
  Users,
  PlusCircle,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Ledger", href: "/ledger", icon: BookOpen },
  { name: "Governance", href: "/governance", icon: Vote },
  { name: "Membres", href: "/members", icon: Users },
  { name: "Nouvelle Tx", href: "/add-transaction", icon: PlusCircle },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-sidebar border-r border-sidebar-border shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-primary-foreground text-primary p-2 rounded-lg">
            <ShieldCheck size={24} />
          </div>
          <span className="text-sidebar-foreground font-bold text-xl tracking-tight">CoopLedger</span>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="block">
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={`w-full justify-start gap-3 text-base ${isActive ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}
                >
                  <Icon size={20} />
                  {item.name}
                </Button>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-sidebar-border">
          <div className="bg-sidebar-accent rounded-md p-3 text-xs text-sidebar-accent-foreground/80 flex flex-col gap-1">
            <span className="font-semibold text-sidebar-foreground">Contrat Coopératif</span>
            <span className="font-mono opacity-80">0x00b0...62F54</span>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden absolute top-0 left-0 right-0 h-16 bg-sidebar border-b border-sidebar-border flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-primary-foreground text-primary p-1.5 rounded-md">
            <ShieldCheck size={20} />
          </div>
          <span className="text-sidebar-foreground font-bold text-lg">CoopLedger</span>
        </div>
        <Button variant="ghost" size="icon" className="text-sidebar-foreground" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </Button>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute inset-0 top-16 bg-background z-40 p-4 border-b border-border shadow-lg flex flex-col">
           <nav className="space-y-2">
            {NAV_ITEMS.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="block" onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={`w-full justify-start gap-3 text-lg h-12 ${isActive ? "bg-primary text-primary-foreground font-medium" : "text-foreground/80"}`}
                  >
                    <Icon size={24} />
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto md:pt-0 pt-16 relative">
        <div className="max-w-6xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
