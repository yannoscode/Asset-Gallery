import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, Coins, ShieldCheck, ThumbsUp, ThumbsDown, Loader2, CheckCircle2, AlertTriangle, ExternalLink, Wallet } from "lucide-react";
import { useBlockchainContext } from "@/hooks/BlockchainContext";
import { OnChainProposal } from "@/lib/contract";

function formatCountdown(deadline: bigint): string {
  const now = BigInt(Math.floor(Date.now() / 1000));
  if (deadline <= now) return "Terminé";
  const diff = Number(deadline - now);
  const d = Math.floor(diff / 86400);
  const h = Math.floor((diff % 86400) / 3600);
  const m = Math.floor((diff % 3600) / 60);
  if (d > 0) return `${d}j ${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m`;
  return `${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${(diff % 60).toString().padStart(2, "0")}s`;
}

function formatFcfa(wei: bigint): string {
  return Number(wei).toLocaleString("fr-FR");
}

function isActive(p: OnChainProposal): boolean {
  return !p.executee && p.dateFinVote > BigInt(Math.floor(Date.now() / 1000));
}

function participation(p: OnChainProposal, quorum: number): number {
  const total = Number(p.votesPour) + Number(p.votesContre);
  if (quorum === 0) return 0;
  return Math.min(Math.round((total / quorum) * 100), 100);
}

export default function Governance() {
  const bc = useBlockchainContext();
  const [voting, setVoting] = useState<{ [id: number]: boolean }>({});
  const [voted, setVoted] = useState<{ [id: number]: string }>({});
  const [txHashes, setTxHashes] = useState<{ [id: number]: string }>({});
  const [voteError, setVoteError] = useState<{ [id: number]: string }>({});
  const [timers, setTimers] = useState(0);

  useEffect(() => {
    const i = setInterval(() => setTimers(t => t + 1), 1000);
    return () => clearInterval(i);
  }, []);

  const handleVote = async (proposal: OnChainProposal, pour: boolean) => {
    if (bc.status !== "connected") {
      bc.connect();
      return;
    }
    const id = proposal.id;
    setVoting(v => ({ ...v, [id]: true }));
    setVoteError(e => ({ ...e, [id]: "" }));
    try {
      const hash = await bc.vote(id, pour);
      setVoted(v => ({ ...v, [id]: pour ? "oui" : "non" }));
      setTxHashes(h => ({ ...h, [id]: hash }));
    } catch (e: any) {
      setVoteError(err => ({
        ...err,
        [id]: e.reason || e.message?.slice(0, 80) || "Erreur vote",
      }));
    } finally {
      setVoting(v => ({ ...v, [id]: false }));
    }
  };

  const proposals = bc.data?.proposals ?? [];
  const activeProposals = proposals.filter(isActive);
  const quorum = bc.data?.quorum ?? 3;

  const totalPour = proposals.reduce((s, p) => s + Number(p.votesPour), 0);
  const totalContre = proposals.reduce((s, p) => s + Number(p.votesContre), 0);
  const totalVotes = totalPour + totalContre;
  const quorumPct = quorum > 0 ? Math.round((totalVotes / (quorum * proposals.length || 1)) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-bold text-foreground">Gouvernance Participative</h1>
        <p className="text-muted-foreground">Votes immuables enregistrés sur Ethereum Sepolia</p>
      </div>

      {/* Connect banner */}
      {bc.status !== "connected" && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center gap-3">
          <AlertTriangle className="text-amber-500 shrink-0" size={20} />
          <div className="flex-1">
            <p className="font-medium text-amber-800">Connectez MetaMask pour voter</p>
            <p className="text-sm text-amber-700">Les propositions en cours sont affichées en lecture seule.</p>
          </div>
          <Button size="sm" onClick={bc.connect} disabled={bc.status === "connecting"} className="shrink-0">
            {bc.status === "connecting" ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Wallet className="w-4 h-4 mr-2" />Connecter</>}
          </Button>
        </div>
      )}

      {bc.error && (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-lg p-3 text-sm">{bc.error}</div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-primary text-primary-foreground p-5 rounded-lg shadow-sm flex items-center gap-4">
          <div className="bg-white/20 p-3 rounded-full"><Users size={24} /></div>
          <div>
            <p className="text-primary-foreground/80 text-sm font-medium">Quorum</p>
            <p className="text-2xl font-bold">{quorum} votes</p>
          </div>
        </div>
        <div className="bg-card border border-border p-5 rounded-lg shadow-sm flex items-center gap-4">
          <div className="bg-accent/20 text-accent p-3 rounded-full"><Clock size={24} /></div>
          <div>
            <p className="text-muted-foreground text-sm font-medium">Votes Actifs</p>
            <p className="text-2xl font-bold text-foreground">
              {bc.loading ? <Loader2 className="inline w-5 h-5 animate-spin" /> : activeProposals.length}
            </p>
          </div>
        </div>
        <div className="bg-card border border-border p-5 rounded-lg shadow-sm flex items-center gap-4">
          <div className="bg-muted p-3 rounded-full"><Coins size={24} className="text-muted-foreground" /></div>
          <div>
            <p className="text-muted-foreground text-sm font-medium">Total Propositions</p>
            <p className="text-xl font-bold text-foreground">{bc.data?.nombrePropositions ?? "—"}</p>
          </div>
        </div>
      </div>

      {/* Proposals */}
      {bc.status === "connected" && proposals.length === 0 && !bc.loading && (
        <div className="text-center py-16 text-muted-foreground">
          <ShieldCheck className="mx-auto mb-3 opacity-30" size={40} />
          <p className="font-medium">Aucune proposition pour l'instant</p>
          <p className="text-sm mt-1">Créez une via le bouton "+" dans la navigation</p>
        </div>
      )}

      {(bc.status !== "connected" || proposals.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {(proposals.length > 0 ? proposals : DEMO_PROPOSALS).map((proposal) => {
            const active = isActive(proposal);
            const id = proposal.id;
            const pct = participation(proposal, quorum);
            const totalV = Number(proposal.votesPour) + Number(proposal.votesContre);
            const pourPct = totalV > 0 ? Math.round((Number(proposal.votesPour) / totalV) * 100) : 0;
            const hasVoted = !!voted[id];
            const isVoting = !!voting[id];
            const err = voteError[id];
            const hash = txHashes[id];

            return (
              <Card key={id} className="overflow-hidden border-border flex flex-col hover:shadow-md transition-shadow">
                <div className="h-2 bg-gradient-to-r from-primary to-primary/60" />
                <CardHeader className="pb-2 flex-none">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {active ? (
                          <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">Actif</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs">Clos</Badge>
                        )}
                        <span className="font-mono text-xs text-muted-foreground">#{id}</span>
                      </div>
                      <h3 className="font-bold text-base leading-tight line-clamp-2">{proposal.description || "Proposition sans description"}</h3>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-3">
                  <div className="bg-muted/50 p-3 rounded-md">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Montant demandé</p>
                    <p className="font-bold text-lg text-foreground">{formatFcfa(proposal.montant)} FCFA</p>
                  </div>

                  <div className="text-xs text-muted-foreground font-mono bg-muted/30 px-2 py-1 rounded truncate">
                    Bénéficiaire: {proposal.beneficiaire?.slice(0, 10)}...{proposal.beneficiaire?.slice(-6)}
                  </div>

                  {active && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock size={12} className="text-primary shrink-0" />
                      <span className="font-mono font-medium">{formatCountdown(proposal.dateFinVote)}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Pour: {Number(proposal.votesPour)}</span>
                      <span className="text-muted-foreground">Contre: {Number(proposal.votesContre)}</span>
                    </div>
                    <Progress value={pourPct} className="h-2 bg-red-100" indicatorClassName="bg-green-500" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{pourPct}% pour</span>
                      <span>Quorum: {pct}%</span>
                    </div>
                  </div>

                  {err && <p className="text-xs text-destructive">{err}</p>}

                  {hasVoted && hash && (
                    <a
                      href={`https://sepolia.etherscan.io/tx/${hash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      <ExternalLink size={10} /> Voir sur Etherscan
                    </a>
                  )}
                </CardContent>

                <CardFooter className="pt-0 flex-none border-t border-border mt-2 p-3">
                  {hasVoted ? (
                    <div className="flex items-center gap-2 text-sm font-medium text-primary w-full justify-center">
                      <CheckCircle2 size={16} />
                      Vote enregistré: {voted[id] === "oui" ? "Pour ✓" : "Contre ✗"}
                    </div>
                  ) : (
                    <div className="flex gap-2 w-full">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                        onClick={() => handleVote(proposal, false)}
                        disabled={isVoting || !active}
                      >
                        {isVoting ? <Loader2 className="w-3 h-3 animate-spin" /> : <ThumbsDown size={14} />}
                        <span className="ml-1">Contre</span>
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 bg-primary"
                        onClick={() => handleVote(proposal, true)}
                        disabled={isVoting || !active}
                      >
                        {isVoting ? <Loader2 className="w-3 h-3 animate-spin" /> : <ThumbsUp size={14} />}
                        <span className="ml-1">Pour</span>
                      </Button>
                    </div>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

const DEMO_PROPOSALS: OnChainProposal[] = [
  {
    id: 0,
    beneficiaire: "0x742d35Cc6634C0532925a3b8D4C9C3A5f3b1234A",
    montant: 800000n,
    description: "Subvention Engrais NPK — Achat groupé 15-15-15",
    dateFinVote: BigInt(Math.floor(Date.now() / 1000) + 7 * 86400),
    executee: false,
    votesPour: 8n,
    votesContre: 2n,
    sel: 0n,
  },
  {
    id: 1,
    beneficiaire: "0x9f7e5A2c8B3D4E1F6A7B8C9D0E1F2A3B4C5D6E7F",
    montant: 450000n,
    description: "Achat Étuveuse Riz — Modernisation du matériel de transformation",
    dateFinVote: BigInt(Math.floor(Date.now() / 1000) + 3 * 86400),
    executee: false,
    votesPour: 12n,
    votesContre: 1n,
    sel: 0n,
  },
  {
    id: 2,
    beneficiaire: "0xA1B2C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8A9B0",
    montant: 125000n,
    description: "Réparation Tracteur John Deere — Maintenance préventive moteur",
    dateFinVote: BigInt(Math.floor(Date.now() / 1000) + 5 * 86400),
    executee: false,
    votesPour: 5n,
    votesContre: 3n,
    sel: 0n,
  },
];
