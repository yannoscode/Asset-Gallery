import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { OnChainProposal } from "@/constants/blockchain";
import { useBlockchainContext } from "@/hooks/BlockchainContext";
import { useSepoliaData } from "@/hooks/useSepoliaData";

const c = colors.light;

function countdown(deadline: bigint): string {
  const now = BigInt(Math.floor(Date.now() / 1000));
  if (deadline <= now) return "Terminé";
  const diff = Number(deadline - now);
  const d = Math.floor(diff / 86400);
  const h = Math.floor((diff % 86400) / 3600);
  const m = Math.floor((diff % 3600) / 60);
  if (d > 0) return `${d}j ${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m`;
  return `${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${(diff % 60).toString().padStart(2, "0")}s`;
}

function isActive(p: OnChainProposal): boolean {
  return !p.executee && p.dateFinVote > BigInt(Math.floor(Date.now() / 1000));
}

const DEMO: OnChainProposal[] = [
  {
    id: 0, beneficiaire: "0x742d35Cc6634C0532925a3b8D4C9C3A5f3b1234A",
    montant: 800000n, description: "Subvention Engrais NPK — Achat groupé 15-15-15",
    dateFinVote: BigInt(Math.floor(Date.now() / 1000) + 7 * 86400),
    executee: false, votesPour: 8n, votesContre: 2n,
  },
  {
    id: 1, beneficiaire: "0x9f7e5A2c8B3D4E1F6A7B8C9D0E1F2A3B4C5D6E7F",
    montant: 450000n, description: "Achat Étuveuse Riz — Modernisation du matériel",
    dateFinVote: BigInt(Math.floor(Date.now() / 1000) + 3 * 86400),
    executee: false, votesPour: 12n, votesContre: 1n,
  },
  {
    id: 2, beneficiaire: "0xA1B2C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8A9B0",
    montant: 125000n, description: "Réparation Tracteur John Deere — Maintenance moteur",
    dateFinVote: BigInt(Math.floor(Date.now() / 1000) + 5 * 86400),
    executee: false, votesPour: 5n, votesContre: 3n,
  },
];

export default function GovernanceScreen() {
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bc = useBlockchainContext();
  const { data: sepoliaData } = useSepoliaData();

  const [voting, setVoting] = useState<{ [id: number]: boolean }>({});
  const [voted, setVoted] = useState<{ [id: number]: "oui" | "non" }>({});
  const [txHashes, setTxHashes] = useState<{ [id: number]: string }>({});
  const [voteErrors, setVoteErrors] = useState<{ [id: number]: string }>({});
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const i = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(i);
  }, []);

  const proposals: OnChainProposal[] = bc.data?.proposals?.length
    ? bc.data.proposals
    : sepoliaData?.proposalCount
    ? []
    : DEMO;

  const quorum = bc.data?.quorum ?? 3;
  const activeCount = proposals.filter(isActive).length;
  const totalVotesPour = proposals.reduce((s, p) => s + Number(p.votesPour), 0);

  const handleVote = async (proposal: OnChainProposal, pour: boolean) => {
    if (bc.status !== "connected") {
      bc.connect();
      return;
    }
    const id = proposal.id;
    setVoting(v => ({ ...v, [id]: true }));
    setVoteErrors(e => ({ ...e, [id]: "" }));
    try {
      const hash = await bc.vote(id, pour);
      setVoted(v => ({ ...v, [id]: pour ? "oui" : "non" }));
      setTxHashes(h => ({ ...h, [id]: hash }));
    } catch (e: any) {
      const msg = e.reason || e.message?.slice(0, 80) || "Erreur vote";
      setVoteErrors(err => ({ ...err, [id]: msg }));
    } finally {
      setVoting(v => ({ ...v, [id]: false }));
    }
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: topPadding }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Gouvernance</Text>
        <Text style={styles.subtitle}>Votes immuables sur Ethereum Sepolia</Text>
      </View>

      {/* Connect Banner */}
      {bc.status !== "connected" && (
        <TouchableOpacity style={styles.connectBanner} onPress={bc.connect} activeOpacity={0.85}>
          <View style={styles.connectLeft}>
            <Feather name="alert-circle" size={16} color="#92400e" />
            <Text style={styles.connectText}>
              {bc.status === "connecting" ? "Connexion MetaMask…" : "Connecter MetaMask pour voter"}
            </Text>
          </View>
          {bc.status === "connecting"
            ? <ActivityIndicator size="small" color="#92400e" />
            : <Feather name="chevron-right" size={16} color="#92400e" />
          }
        </TouchableOpacity>
      )}

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>QUORUM</Text>
          <Text style={styles.statValue}>{quorum}</Text>
          <Text style={styles.statSub}>votes requis</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>VOTES ACTIFS</Text>
          <Text style={styles.statValue}>{activeCount}</Text>
          {bc.loading && <ActivityIndicator size="small" color={c.primary} style={{ marginTop: 2 }} />}
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>TOTAL POUR</Text>
          <Text style={styles.statValue}>{totalVotesPour}</Text>
          <Text style={styles.statSub}>votes</Text>
        </View>
      </View>

      {/* Info Banner */}
      <View style={styles.infoBanner}>
        <Feather name="shield" size={15} color={c.primary} />
        <Text style={styles.infoText}>
          Chaque vote est enregistré de façon immuable sur la blockchain Ethereum. Transparent et vérifiable par tous.
        </Text>
      </View>

      {/* Proposals */}
      <Text style={styles.sectionTitle}>Propositions en cours</Text>

      {proposals.map((proposal) => {
        const active = isActive(proposal);
        const id = proposal.id;
        const totalV = Number(proposal.votesPour) + Number(proposal.votesContre);
        const pourPct = totalV > 0 ? Math.round((Number(proposal.votesPour) / totalV) * 100) : 0;
        const hasVoted = !!voted[id];
        const isVoting = !!voting[id];
        const err = voteErrors[id];
        const hash = txHashes[id];

        return (
          <View key={id} style={styles.proposalCard}>
            <View style={styles.proposalHeader}>
              <View style={[styles.badge, active ? styles.badgeActive : styles.badgeClosed]}>
                <Text style={[styles.badgeText, active ? styles.badgeTextActive : styles.badgeTextClosed]}>
                  {active ? "Actif" : "Clos"}
                </Text>
              </View>
              <Text style={styles.proposalId}>#{id}</Text>
            </View>

            <Text style={styles.proposalTitle} numberOfLines={2}>{proposal.description}</Text>

            <View style={styles.amountRow}>
              <Text style={styles.amountLabel}>MONTANT</Text>
              <Text style={styles.amountValue}>{Number(proposal.montant).toLocaleString("fr-FR")} FCFA</Text>
            </View>

            <Text style={styles.addrText} numberOfLines={1}>
              Bénéficiaire: {proposal.beneficiaire.slice(0, 10)}…{proposal.beneficiaire.slice(-6)}
            </Text>

            {active && (
              <View style={styles.timerRow}>
                <Feather name="clock" size={12} color={c.primary} />
                <Text style={styles.timerText}>{countdown(proposal.dateFinVote)}</Text>
              </View>
            )}

            {/* Vote bars */}
            <View style={styles.voteStats}>
              <View style={styles.voteRow}>
                <Text style={styles.voteStat}>Pour: {Number(proposal.votesPour)}</Text>
                <Text style={styles.voteStat}>Contre: {Number(proposal.votesContre)}</Text>
              </View>
              <View style={styles.voteBarBg}>
                <View style={[styles.voteBarFill, { width: `${pourPct}%` as any }]} />
              </View>
              <View style={styles.voteRow}>
                <Text style={styles.votePct}>{pourPct}% pour</Text>
                <Text style={styles.votePct}>Quorum: {quorum} votes</Text>
              </View>
            </View>

            {err ? <Text style={styles.errText}>{err}</Text> : null}

            {hash ? (
              <TouchableOpacity
                onPress={() => Linking.openURL(`https://sepolia.etherscan.io/tx/${hash}`)}
              >
                <Text style={styles.etherscanLink}>✓ Vote enregistré — Voir sur Etherscan →</Text>
              </TouchableOpacity>
            ) : null}

            {/* Vote Buttons */}
            {hasVoted ? (
              <View style={styles.votedRow}>
                <Feather name="check-circle" size={15} color={c.primary} />
                <Text style={styles.votedText}>
                  Votre vote: {voted[id] === "oui" ? "Pour ✓" : "Contre ✗"}
                </Text>
              </View>
            ) : (
              <View style={styles.voteBtns}>
                <TouchableOpacity
                  style={[styles.voteBtn, styles.voteBtnContre, (!active || isVoting) && styles.voteBtnDisabled]}
                  onPress={() => active && handleVote(proposal, false)}
                  disabled={!active || isVoting}
                  activeOpacity={0.8}
                >
                  {isVoting
                    ? <ActivityIndicator size="small" color="#dc2626" />
                    : <Feather name="thumbs-down" size={14} color="#dc2626" />
                  }
                  <Text style={styles.voteBtnTextContre}>Contre</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.voteBtn, styles.voteBtnPour, (!active || isVoting) && styles.voteBtnDisabled]}
                  onPress={() => active && handleVote(proposal, true)}
                  disabled={!active || isVoting}
                  activeOpacity={0.8}
                >
                  {isVoting
                    ? <ActivityIndicator size="small" color="#fff" />
                    : <Feather name="thumbs-up" size={14} color="#fff" />
                  }
                  <Text style={styles.voteBtnTextPour}>Pour</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );
      })}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: c.background },
  content: { paddingHorizontal: 16, paddingBottom: 20 },
  header: { paddingVertical: 16 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", color: c.foreground },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", color: c.mutedForeground, marginTop: 4 },

  connectBanner: {
    backgroundColor: "#fef3c7", borderWidth: 1, borderColor: "#fde68a",
    borderRadius: 12, padding: 12, flexDirection: "row", alignItems: "center",
    justifyContent: "space-between", marginBottom: 14,
  },
  connectLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  connectText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#92400e" },

  statsRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  statCard: {
    flex: 1, backgroundColor: c.card, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: c.cardBorder, gap: 2,
  },
  statLabel: { fontSize: 8, fontFamily: "Inter_600SemiBold", color: c.mutedForeground, letterSpacing: 0.8, textTransform: "uppercase" },
  statValue: { fontSize: 20, fontFamily: "Inter_700Bold", color: c.foreground },
  statSub: { fontSize: 9, fontFamily: "Inter_400Regular", color: c.mutedForeground },

  infoBanner: {
    backgroundColor: "#f0fdf4", borderRadius: 10, padding: 12, borderWidth: 1, borderColor: "#bbf7d0",
    flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 18,
  },
  infoText: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#166534", lineHeight: 16, flex: 1 },

  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: c.foreground, marginBottom: 12 },

  proposalCard: {
    backgroundColor: c.card, borderRadius: 16, padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: c.cardBorder, gap: 10,
    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
  },
  proposalHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  badgeActive: { backgroundColor: "#dcfce7" },
  badgeClosed: { backgroundColor: c.muted },
  badgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  badgeTextActive: { color: "#166534" },
  badgeTextClosed: { color: c.mutedForeground },
  proposalId: { fontSize: 11, fontFamily: "Inter_400Regular", color: c.mutedForeground },

  proposalTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: c.foreground, lineHeight: 21 },

  amountRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  amountLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: c.mutedForeground, textTransform: "uppercase", letterSpacing: 0.8 },
  amountValue: { fontSize: 16, fontFamily: "Inter_700Bold", color: c.foreground },

  addrText: { fontSize: 10, fontFamily: "Inter_400Regular", color: c.mutedForeground },

  timerRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  timerText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: c.primary },

  voteStats: { gap: 5 },
  voteRow: { flexDirection: "row", justifyContent: "space-between" },
  voteStat: { fontSize: 11, fontFamily: "Inter_500Medium", color: c.mutedForeground },
  voteBarBg: { height: 6, backgroundColor: "#fee2e2", borderRadius: 3, overflow: "hidden" },
  voteBarFill: { height: "100%" as any, backgroundColor: "#16a34a", borderRadius: 3 },
  votePct: { fontSize: 10, fontFamily: "Inter_400Regular", color: c.mutedForeground },

  errText: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#dc2626" },
  etherscanLink: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: c.primary },

  votedRow: { flexDirection: "row", alignItems: "center", gap: 6, paddingTop: 4 },
  votedText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: c.primary },

  voteBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  voteBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, paddingVertical: 12, borderRadius: 12,
  },
  voteBtnContre: { borderWidth: 1.5, borderColor: "#fca5a5", backgroundColor: "#fff" },
  voteBtnPour: { backgroundColor: c.primary },
  voteBtnDisabled: { opacity: 0.5 },
  voteBtnTextContre: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#dc2626" },
  voteBtnTextPour: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
