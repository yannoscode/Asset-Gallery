import { motion } from "framer-motion";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  RefreshCw,
  Loader2,
  Link as LinkIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { useEffect, useState } from "react";
import { useBlockchainContext } from "@/hooks/BlockchainContext";

const EXPENSE_DATA = [
  { name: "Semences", value: 70, color: "hsl(var(--chart-1))" },
  { name: "Logistique", value: 25, color: "hsl(var(--chart-2))" },
  { name: "Autres", value: 5, color: "hsl(var(--chart-5))" },
];

const DEMO_ACTIVITY = [
  { id: 1, title: "Vente maïs Lot A12", amount: "+450,000 FCFA", type: "income", date: "Il y a 2 heures", hash: "0x8F...3A9" },
  { id: 2, title: "Entretien tracteur John Deere", amount: "-85,000 FCFA", type: "expense", date: "Hier", hash: "0x1A...9C2" },
  { id: 3, title: "Vote: Achat Étuveuse", amount: "Nouveau vote", type: "vote", date: "Il y a 2 jours", hash: "0x9B...4D1" },
];

function formatFcfa(n: number) {
  return n.toLocaleString("fr-FR");
}

function timeAgo(timestamp: bigint) {
  const diff = Date.now() - Number(timestamp) * 1000;
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (d > 0) return `Il y a ${d}j`;
  if (h > 0) return `Il y a ${h}h`;
  return "À l'instant";
}

function shortAddr(addr: string) {
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

function BlockchainConnectBanner({ connect }: { connect: () => void }) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-center justify-between gap-4 mb-4">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-amber-100">
          <LinkIcon className="w-4 h-4 text-amber-600" />
        </div>
        <div>
          <p className="text-sm font-semibold text-amber-900">Connectez MetaMask pour voir les données réelles</p>
          <p className="text-xs text-amber-700">Réseau : Sepolia Testnet · 0x00b047673aCE660971cbc6A0EA75B75934d62F54</p>
        </div>
      </div>
      <Button size="sm" onClick={connect} className="bg-amber-500 hover:bg-amber-600 text-white shrink-0">
        Connecter
      </Button>
    </div>
  );
}

export default function Dashboard() {
  const { status, data, loading, error, connect, refresh } = useBlockchainContext();
  const [timeLeft, setTimeLeft] = useState(3 * 24 * 60 * 60);
  const [voting, setVoting] = useState<Record<string, boolean>>({});
  const { vote } = useBlockchainContext();

  const isConnected = status === "connected" && data;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${d}j ${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  };

  const handleVote = async (propId: bigint, choix: boolean) => {
    const key = propId.toString();
    setVoting((v) => ({ ...v, [key]: true }));
    try {
      await vote(propId, choix);
    } catch (e: any) {
      alert(e.reason || e.message || "Erreur vote");
    } finally {
      setVoting((v) => ({ ...v, [key]: false }));
    }
  };

  const solde = isConnected ? data.solde : 7_000_000;
  const nombreTx = isConnected ? data.nombreTx : 42;
  const nombreVotes = isConnected ? data.nombreVotes : 3;
  const nombreMembres = isConnected ? data.nombreMembres : 12;

  const activeProposition = isConnected && data.propositions.length > 0
    ? data.propositions.find((p) => !p.executee)
    : null;

  const secondsLeft = activeProposition
    ? Math.max(0, Number(activeProposition.timestampFin) - Math.floor(Date.now() / 1000))
    : timeLeft;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Top Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard Principal</h1>
          <p className="text-muted-foreground">Vue d'ensemble de la coopérative</p>
        </div>
        <div className="flex items-center gap-3">
          {isConnected && (
            <Button
              size="sm"
              variant="outline"
              onClick={refresh}
              disabled={loading}
              className="gap-2 text-xs"
            >
              {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
              Actualiser
            </Button>
          )}
          <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full border border-primary/20">
            <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500 animate-pulse" : "bg-primary animate-pulse"}`} />
            <span className="font-semibold text-sm tracking-wide">
              {isConnected ? "BLOCKCHAIN LIVE" : "LIVE BLOCKCHAIN"}
            </span>
          </div>
        </div>
      </div>

      {/* Connect Banner (when not connected) */}
      {status === "disconnected" && <BlockchainConnectBanner connect={connect} />}

      {/* Error Banner */}
      {error && status !== "disconnected" && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Balance + Vote */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 bg-card border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">Solde Coopératif Actuel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              {loading && !isConnected ? (
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              ) : (
                <>
                  <span className="text-5xl font-bold text-foreground tracking-tight">{formatFcfa(solde)}</span>
                  <span className="text-2xl text-muted-foreground font-medium">FCFA</span>
                </>
              )}
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span className="font-mono text-xs break-all">0x00b047673aCE660971cbc6A0EA75B75934d62F54</span>
            </div>
            {isConnected && (
              <div className="mt-3 grid grid-cols-3 gap-4 pt-3 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Transactions</p>
                  <p className="font-bold text-lg">{nombreTx}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Membres</p>
                  <p className="font-bold text-lg">{nombreMembres}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Votes actifs</p>
                  <p className="font-bold text-lg">{nombreVotes}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vote Widget */}
        <Card className="bg-accent/10 border-accent/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-accent-foreground text-sm font-bold flex items-center gap-2">
              <VoteIcon className="w-4 h-4" />
              {activeProposition ? activeProposition.description : "Vote en Cours"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold text-lg text-foreground mb-1">
              {activeProposition ? `${formatFcfa(Number(activeProposition.montant))} FCFA` : "Achat Étuveuse Riz"}
            </p>
            <div className="flex items-center gap-2 text-accent-foreground mb-3 font-mono bg-accent/20 px-2 py-1 rounded-md text-sm">
              <Clock className="w-4 h-4" />
              <span>{formatTime(secondsLeft)}</span>
            </div>
            {activeProposition ? (
              <>
                <div className="w-full bg-muted rounded-full h-2 mb-1">
                  {(() => {
                    const total = Number(activeProposition.votesOui) + Number(activeProposition.votesNon);
                    const pct = total > 0 ? Math.round((Number(activeProposition.votesOui) / total) * 100) : 0;
                    return <div className="bg-accent h-2 rounded-full" style={{ width: `${pct}%` }} />;
                  })()}
                </div>
                <p className="text-xs text-muted-foreground text-right mb-3">
                  {Number(activeProposition.votesOui)} OUI · {Number(activeProposition.votesNon)} NON
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1 bg-primary text-primary-foreground text-xs"
                    disabled={!!voting[activeProposition.id.toString()]}
                    onClick={() => handleVote(activeProposition.id, true)}
                  >
                    {voting[activeProposition.id.toString()] ? <Loader2 className="w-3 h-3 animate-spin" /> : "✓ OUI"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 text-xs border-primary/30"
                    disabled={!!voting[activeProposition.id.toString()]}
                    onClick={() => handleVote(activeProposition.id, false)}
                  >
                    ✗ NON
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-accent h-2 rounded-full" style={{ width: "78%" }} />
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-right">78% Quorum</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stocks */}
        <Card className="lg:col-span-1 border-border shadow-sm">
          <CardHeader>
            <CardTitle>Stocks & Prix du Marché</CardTitle>
            <CardDescription>Mis à jour quotidiennement</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { name: "Riz Long Grain", stock: "4.2 T", prix: "350 XOF/kg", trend: "+2%", up: true },
              { name: "Maïs", stock: "12.5 T", prix: "210 XOF/kg", trend: "0%", up: null },
              { name: "Soja", stock: "8.1 T", prix: "420 XOF/kg", trend: "-1.5%", up: false },
            ].map((item, i) => (
              <div key={i} className={`flex justify-between items-center ${i < 2 ? "pb-2 border-b border-border" : ""}`}>
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-xs text-muted-foreground">Stock: {item.stock}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{item.prix}</p>
                  <p className={`text-xs flex items-center justify-end ${item.up === true ? "text-primary" : item.up === false ? "text-destructive" : "text-muted-foreground"}`}>
                    {item.up === true ? <ArrowUpRight className="w-3 h-3" /> : item.up === false ? <ArrowDownRight className="w-3 h-3" /> : null}
                    {item.trend}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Expenses Chart */}
        <Card className="lg:col-span-1 border-border shadow-sm">
          <CardHeader>
            <CardTitle>Répartition des Dépenses</CardTitle>
            <CardDescription>Mois en cours</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] flex flex-col justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={EXPENSE_DATA}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {EXPENSE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "0.5rem" }}
                  itemStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card className="lg:col-span-1 border-border shadow-sm">
          <CardHeader>
            <CardTitle>Activité Récente</CardTitle>
            <CardDescription>
              {isConnected ? "Données blockchain en direct" : "Dernières opérations"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isConnected && data.transactions.length > 0
              ? data.transactions.slice(0, 4).map((tx) => (
                  <div key={tx.id.toString()} className="flex gap-3">
                    <div className={`mt-0.5 p-2 rounded-full shrink-0 ${
                      !tx.estDepense ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
                    }`}>
                      {!tx.estDepense ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{tx.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">{timeAgo(tx.timestamp)}</span>
                        <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 font-mono font-normal">
                          {shortAddr(tx.auteur)}
                        </Badge>
                      </div>
                    </div>
                    <div className={`text-sm font-semibold whitespace-nowrap ${
                      !tx.estDepense ? "text-primary" : "text-destructive"
                    }`}>
                      {tx.estDepense ? "-" : "+"}{formatFcfa(Number(tx.montant))} F
                    </div>
                  </div>
                ))
              : DEMO_ACTIVITY.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className={`mt-0.5 p-2 rounded-full shrink-0 ${
                      item.type === "income" ? "bg-primary/10 text-primary" :
                      item.type === "expense" ? "bg-destructive/10 text-destructive" :
                      "bg-accent/10 text-accent"
                    }`}>
                      {item.type === "income" ? <ArrowUpRight className="w-4 h-4" /> :
                       item.type === "expense" ? <ArrowDownRight className="w-4 h-4" /> :
                       <Activity className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">{item.date}</span>
                        <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 font-mono font-normal">
                          {item.hash}
                        </Badge>
                      </div>
                    </div>
                    <div className={`text-sm font-semibold whitespace-nowrap ${
                      item.type === "income" ? "text-primary" :
                      item.type === "expense" ? "text-destructive" : "text-foreground"
                    }`}>
                      {item.amount}
                    </div>
                  </div>
                ))
            }
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}

function VoteIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 12 2 2 4-4" />
      <path d="M5 18v3h14v-3" />
      <path d="M14 6.5 9.5 2 4 7.5a2.12 2.12 0 0 0 0 3l3.5 3.5a2.12 2.12 0 0 0 3 0L14 6.5Z" />
    </svg>
  );
}
