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
  Wallet,
  WifiOff,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBlockchainContext } from "@/hooks/BlockchainContext";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Ledger", href: "/ledger", icon: BookOpen },
  { name: "Governance", href: "/governance", icon: Vote },
  { name: "Membres", href: "/members", icon: Users },
  { name: "Nouvelle Tx", href: "/add-transaction", icon: PlusCircle },
];

function MetaMaskButton() {
  const { status, data, connect, disconnect } = useBlockchainContext();

  if (status === "connecting") {
    return (
      <Button size="sm" disabled className="gap-2 text-xs">
        <Loader2 className="w-3 h-3 animate-spin" />
        Connexion...
      </Button>
    );
  }

  if (status === "wrong_network") {
    return (
      <Button size="sm" variant="destructive" onClick={connect} className="gap-2 text-xs">
        <AlertTriangle className="w-3 h-3" />
        Mauvais réseau
      </Button>
    );
  }

  if (status === "connected" && data) {
    const short = data.userAddress.slice(0, 6) + "..." + data.userAddress.slice(-4);
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={disconnect}
        className="gap-2 text-xs border-primary/30 text-primary hover:bg-primary/10"
      >
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        {short}
      </Button>
    );
  }

  return (
    <Button
      size="sm"
      onClick={connect}
      className="gap-2 text-xs bg-amber-500 hover:bg-amber-600 text-white border-none"
    >
      <Wallet className="w-3 h-3" />
      Connecter MetaMask
    </Button>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { status, error } = useBlockchainContext();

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
        <div className="p-4 border-t border-sidebar-border space-y-3">
          {/* MetaMask connect */}
          <MetaMaskButton />

          {/* Error */}
          {error && status !== "connected" && (
            <p className="text-[10px] text-destructive leading-tight">{error}</p>
          )}

          {/* Contract info */}
          <div className="bg-sidebar-accent rounded-md p-3 text-xs text-sidebar-accent-foreground/80 flex flex-col gap-1">
            <div className="flex items-center gap-1.5">
              {status === "connected"
                ? <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                : <WifiOff className="w-3 h-3 opacity-50" />
              }
              <span className="font-semibold text-sidebar-foreground">Contrat Coopératif</span>
            </div>
            <span className="font-mono opacity-70 text-[10px] break-all">0x00b047673aCE660971cbc6A0EA75B75934d62F54</span>
            <span className="text-[10px] opacity-50">Sepolia Testnet</span>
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
        <div className="flex items-center gap-2">
          <MetaMaskButton />
          <Button variant="ghost" size="icon" className="text-sidebar-foreground" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </Button>
        </div>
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
