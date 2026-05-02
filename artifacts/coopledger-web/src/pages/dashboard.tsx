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
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { useEffect, useState } from "react";
import { useBlockchainContext } from "@/hooks/BlockchainContext";
import { OnChainProposal } from "@/lib/contract";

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

function formatFcfa(n: number | bigint) {
  return Number(n).toLocaleString("fr-FR");
}

function formatCountdown(dateFinVote: bigint): string {
  const now = BigInt(Math.floor(Date.now() / 1000));
  if (dateFinVote <= now) return "Terminé";
  const diff = Number(dateFinVote - now);
  const d = Math.floor(diff / 86400);
  const h = Math.floor((diff % 86400) / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  if (d > 0) return `${d}j ${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m`;
  return `${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
}

function shortAddr(addr: string) {
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

function isActive(p: OnChainProposal): boolean {
  return !p.executee && p.dateFinVote > BigInt(Math.floor(Date.now() / 1000));
}

function BlockchainConnectBanner({ connect, status }: { connect: () => void; status: string }) {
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
      <Button
        size="sm"
        onClick={connect}
        disabled={status === "connecting"}
        className="bg-amber-500 hover:bg-amber-600 text-white shrink-0"
      >
        {status === "connecting" ? <Loader2 className="w-3 h-3 animate-spin" /> : "Connecter"}
      </Button>
    </div>
  );
}

export default function Dashboard() {
  const { status, data, loading, error, connect, refresh, vote } = useBlockchainContext();
  const [voting, setVoting] = useState<Record<number, boolean>>({});
  const [votedHash, setVotedHash] = useState<Record<number, string>>({});
  const [tick, setTick] = useState(0);

  const isConnected = status === "connected" && data;

  useEffect(() => {
    const i = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(i);
  }, []);

  const handleVote = async (id: number, pour: boolean) => {
    setVoting(v => ({ ...v, [id]: true }));
    try {
      const hash = await vote(id, pour);
      setVotedHash(h => ({ ...h, [id]: hash }));
    } catch (e: any) {
      alert(e.reason || e.message || "Erreur vote");
    } finally {
      setVoting(v => ({ ...v, [id]: false }));
    }
  };

  // Connected: use real data. Disconnected: demo values
  const ethBalance = isConnected ? data.ethBalance : "0.042";
  const nombrePropositions = isConnected ? data.nombrePropositions : 3;
  const quorum = isConnected ? data.quorum : 3;
  const proposals: OnChainProposal[] = isConnected ? data.proposals : DEMO_PROPOSALS;
  const activeProposal = proposals.find(isActive) ?? null;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard Principal</h1>
          <p className="text-muted-foreground">Vue d'ensemble · CoopLedger Protocol</p>
        </div>
        <div className="flex items-center gap-3">
          {isConnected && (
            <Button size="sm" variant="outline" onClick={refresh} disabled={loading} className="gap-2 text-xs">
              {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
              Actualiser
            </Button>
          )}
          <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full border border-primary/20">
            <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500 animate-pulse" : "bg-primary animate-pulse"}`} />
            <span className="font-semibold text-sm tracking-wide">
              {isConnected ? "LIVE · CONNECTÉ" : "LIVE BLOCKCHAIN"}
            </span>
          </div>
        </div>
      </div>

      {/* Connect Banner */}
      {status !== "connected" && <BlockchainConnectBanner connect={connect} status={status} />}
      {error && status !== "disconnected" && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>
      )}

      {/* Connected info */}
      {isConnected && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-2.5 flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck size={15} className="text-primary" />
            <span className="font-mono text-muted-foreground">{data.userAddress.slice(0, 10)}...{data.userAddress.slice(-8)}</span>
          </div>
          <Badge variant="outline" className={data.isMembre ? "border-green-300 text-green-700 bg-green-50" : "border-amber-300 text-amber-700"}>
            {data.isMembre ? "Membre ✓" : "Non-membre"}
          </Badge>
          {data.isTresorier && (
            <Badge className="bg-primary/10 text-primary border-primary/20">Trésorier</Badge>
          )}
          {data.fondsRetrait > 0n && (
            <Badge className="bg-accent/20 text-accent border-accent/30">
              Retrait disponible: {formatFcfa(data.fondsRetrait)} FCFA
            </Badge>
          )}
        </div>
      )}

      {/* Balance + Vote */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 bg-card border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">Solde ETH du Contrat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              {loading && !isConnected ? (
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              ) : (
                <>
                  <span className="text-5xl font-bold text-foreground tracking-tight">{Number(ethBalance).toFixed(4)}</span>
                  <span className="text-2xl text-muted-foreground font-medium">ETH</span>
                </>
              )}
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span className="font-mono text-xs break-all">0x00b047673aCE660971cbc6A0EA75B75934d62F54</span>
              <a
                href="https://sepolia.etherscan.io/address/0x00b047673aCE660971cbc6A0EA75B75934d62F54"
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary"
              >
                <ExternalLink size={12} />
              </a>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-4 pt-3 border-t border-border">
              <div>
                <p className="text-xs text-muted-foreground">Propositions</p>
                <p className="font-bold text-lg">{nombrePropositions}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Quorum</p>
                <p className="font-bold text-lg">{quorum} votes</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Votes actifs</p>
                <p className="font-bold text-lg">{proposals.filter(isActive).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vote Widget */}
        <Card className="bg-accent/10 border-accent/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-accent-foreground text-sm font-bold flex items-center gap-2">
              <VoteIcon className="w-4 h-4" />
              {activeProposal ? "Vote en Cours" : "Aucun vote actif"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeProposal ? (
              <>
                <p className="font-semibold text-base text-foreground mb-1 line-clamp-2">{activeProposal.description}</p>
                <p className="text-lg font-bold text-primary mb-2">{formatFcfa(activeProposal.montant)} FCFA</p>
                <div className="flex items-center gap-2 text-accent-foreground mb-3 font-mono bg-accent/20 px-2 py-1 rounded-md text-sm">
                  <Clock className="w-4 h-4" />
                  <span>{formatCountdown(activeProposal.dateFinVote)}</span>
                </div>
                {(() => {
                  const total = Number(activeProposal.votesPour) + Number(activeProposal.votesContre);
                  const pct = total > 0 ? Math.round((Number(activeProposal.votesPour) / total) * 100) : 0;
                  return (
                    <>
                      <div className="w-full bg-red-100 rounded-full h-2 mb-1 overflow-hidden">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">
                        {Number(activeProposal.votesPour)} pour · {Number(activeProposal.votesContre)} contre
                      </p>
                    </>
                  );
                })()}

                {votedHash[activeProposal.id] ? (
                  <div className="text-center py-2">
                    <p className="text-sm font-semibold text-primary">Vote enregistré ✓</p>
                    <a
                      href={`https://sepolia.etherscan.io/tx/${votedHash[activeProposal.id]}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary hover:underline flex items-center justify-center gap-1 mt-1"
                    >
                      <ExternalLink size={10} /> Voir sur Etherscan
                    </a>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 border-red-200 text-red-600 hover:bg-red-50 text-xs gap-1"
                      disabled={!!voting[activeProposal.id] || !isConnected}
                      onClick={() => handleVote(activeProposal.id, false)}
                    >
                      {voting[activeProposal.id] ? <Loader2 className="w-3 h-3 animate-spin" /> : <ThumbsDown size={12} />}
                      Contre
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 bg-primary text-primary-foreground text-xs gap-1"
                      disabled={!!voting[activeProposal.id] || !isConnected}
                      onClick={() => handleVote(activeProposal.id, true)}
                    >
                      {voting[activeProposal.id] ? <Loader2 className="w-3 h-3 animate-spin" /> : <ThumbsUp size={12} />}
                      Pour
                    </Button>
                  </div>
                )}
                {!isConnected && (
                  <p className="text-xs text-muted-foreground text-center mt-2">Connectez MetaMask pour voter</p>
                )}
              </>
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <ShieldCheck className="mx-auto mb-2 opacity-30" size={32} />
                <p className="text-sm">Toutes les propositions sont closes</p>
                <p className="text-xs mt-1">Créez une nouvelle via le bouton "+"</p>
              </div>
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
              { name: "Riz Long Grain", stock: "450 T", prix: "550 XOF/kg", trend: "+12%", up: true },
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
                  <p className={`text-xs flex items-center justify-end gap-1 ${item.up === true ? "text-primary" : item.up === false ? "text-destructive" : "text-muted-foreground"}`}>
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
            <CardDescription>Budget coopérative</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] flex flex-col justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={EXPENSE_DATA} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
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
            <CardTitle>Propositions Récentes</CardTitle>
            <CardDescription>
              {isConnected ? "Données blockchain en direct" : "Données démo — connectez MetaMask"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isConnected && proposals.length > 0
              ? proposals.slice(0, 4).map((p) => (
                  <div key={p.id} className="flex gap-3">
                    <div className={`mt-0.5 p-2 rounded-full shrink-0 ${
                      isActive(p) ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}>
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{p.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 font-mono font-normal">
                          #{p.id}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{Number(p.votesPour)} pour</span>
                      </div>
                    </div>
                    <div className={`text-sm font-semibold whitespace-nowrap ${isActive(p) ? "text-primary" : "text-muted-foreground"}`}>
                      {formatFcfa(p.montant)} F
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
                        <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 font-mono font-normal">{item.hash}</Badge>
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
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 12 2 2 4-4" />
      <path d="M5 18v3h14v-3" />
      <path d="M14 6.5 9.5 2 4 7.5a2.12 2.12 0 0 0 0 3l3.5 3.5a2.12 2.12 0 0 0 3 0L14 6.5Z" />
    </svg>
  );
}

const DEMO_PROPOSALS: OnChainProposal[] = [
  {
    id: 0, beneficiaire: "0x742d35Cc6634C0532925a3b8D4C9C3A5f3b1234A",
    montant: 800000n, description: "Subvention Engrais NPK — Achat groupé 15-15-15",
    dateFinVote: BigInt(Math.floor(Date.now() / 1000) + 7 * 86400),
    executee: false, votesPour: 8n, votesContre: 2n, sel: 0n,
  },
  {
    id: 1, beneficiaire: "0x9f7e5A2c8B3D4E1F6A7B8C9D0E1F2A3B4C5D6E7F",
    montant: 450000n, description: "Achat Étuveuse Riz — Modernisation du matériel",
    dateFinVote: BigInt(Math.floor(Date.now() / 1000) + 3 * 86400),
    executee: false, votesPour: 12n, votesContre: 1n, sel: 0n,
  },
  {
    id: 2, beneficiaire: "0xA1B2C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8A9B0",
    montant: 125000n, description: "Réparation Tracteur John Deere — Maintenance moteur",
    dateFinVote: BigInt(Math.floor(Date.now() / 1000) + 5 * 86400),
    executee: false, votesPour: 5n, votesContre: 3n, sel: 0n,
  },
];
