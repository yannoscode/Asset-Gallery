import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import colors from "@/constants/colors";
import { CONTRACT_SHORT } from "@/constants/blockchain";
import { COOP_STATS, TRANSACTIONS, VOTE_PROPOSALS } from "@/constants/data";
import { useSepoliaData } from "@/hooks/useSepoliaData";
import { useBlockchainContext } from "@/hooks/BlockchainContext";

const c = colors.light;

function LiveDot() {
  const anim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 0.25, duration: 700, useNativeDriver: false }),
        Animated.timing(anim, { toValue: 1, duration: 700, useNativeDriver: false }),
      ])
    ).start();
  }, []);
  return <Animated.View style={[styles.liveDot, { opacity: anim }]} />;
}

function MiniBar({ pct, color }: { pct: number; color: string }) {
  return (
    <View style={styles.miniBarWrap}>
      <View style={[styles.miniBarFill, { width: `${pct}%` as any, backgroundColor: color }]} />
    </View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const blockchain = useSepoliaData();
  const bc = useBlockchainContext();

  const [voteTime, setVoteTime] = useState({ h: 14, m: 22, s: 5 });
  const pad = (n: number) => String(n).padStart(2, "0");

  useEffect(() => {
    const t = setInterval(() => {
      setVoteTime((prev) => {
        let { h, m, s } = prev;
        s--;
        if (s < 0) { s = 59; m--; }
        if (m < 0) { m = 59; h--; }
        if (h < 0) h = 0;
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const topPad = Platform.OS === "web" ? 0 : insets.top;
  const activeVote = VOTE_PROPOSALS[0];
  const recentTxs = TRANSACTIONS.slice(0, 4);

  return (
    <ScrollView
      style={[styles.container, { paddingTop: topPad }]}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      {/* ── HERO CARD ────────────────────────────── */}
      <View style={styles.heroCard}>
        {/* Top row */}
        <View style={styles.heroTopRow}>
          <View style={styles.heroLabelRow}>
            <Feather name="credit-card" size={14} color="rgba(255,255,255,0.7)" />
            <Text style={styles.heroLabel}>Solde Coopératif</Text>
          </View>
          <View style={styles.livePill}>
            <LiveDot />
            <Text style={styles.livePillText}>LIVE{"\n"}BLOCKCHAIN</Text>
          </View>
        </View>

        {/* Amount */}
        <Text style={styles.heroAmount}>
          {COOP_STATS.solde.toLocaleString("fr-FR")}
        </Text>
        <Text style={styles.heroFcfa}>FCFA</Text>

        {/* Address */}
        <View style={styles.heroAddrRow}>
          <Feather name="lock" size={11} color="rgba(255,255,255,0.5)" />
          <Text style={styles.heroAddr}>{CONTRACT_SHORT}</Text>
        </View>

        <Text style={styles.heroSecured}>
          Secured by CoopLedger Protocol {blockchain.isVerified ? "· ✓ Vérifié" : "v2.4"}
        </Text>

        {/* MetaMask connect strip */}
        {bc.status === "connected" && bc.data ? (
          <View style={styles.mmConnected}>
            <Feather name="check-circle" size={12} color="#4ade80" />
            <Text style={styles.mmConnectedText}>
              {bc.data.userAddress.slice(0, 8)}…{bc.data.userAddress.slice(-6)}
            </Text>
            <View style={[styles.mmRoleBadge, bc.data.isMembre ? styles.mmRoleBadgeMembre : {}]}>
              <Text style={styles.mmRoleBadgeText}>
                {bc.data.isMembre ? "Membre ✓" : "Visiteur"}
              </Text>
            </View>
            <TouchableOpacity onPress={bc.disconnect} style={styles.mmDisconnect}>
              <Feather name="log-out" size={11} color="rgba(255,255,255,0.5)" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.mmConnectBtn}
            onPress={bc.connect}
            activeOpacity={0.8}
            disabled={bc.status === "connecting"}
          >
            {bc.status === "connecting" ? (
              <ActivityIndicator size="small" color={c.primary} />
            ) : (
              <Feather name="link" size={13} color={c.primary} />
            )}
            <Text style={styles.mmConnectText}>
              {bc.status === "connecting" ? "Connexion…" : "Connecter MetaMask"}
            </Text>
          </TouchableOpacity>
        )}

        {/* Buttons */}
        <View style={styles.heroBtns}>
          <TouchableOpacity
            style={styles.heroBtnPrimary}
            onPress={() => router.push("/(tabs)/add")}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={16} color={c.primary} />
            <Text style={styles.heroBtnPrimaryText}>Proposer</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.heroBtnOutline}
            onPress={() => router.push("/(tabs)/ledger")}
            activeOpacity={0.85}
          >
            <Text style={styles.heroBtnOutlineText}>Historique</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── VOTE EN COURS ─────────────────────────── */}
      <View style={styles.voteCard}>
        <View style={styles.voteLeft}>
          <View style={styles.voteIconBox}>
            <Feather name="clipboard" size={20} color="#92400e" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.voteTitle}>Vote en Cours</Text>
            <Text style={styles.voteDesc} numberOfLines={2}>
              Décision coopérative : {activeVote.titre} — {activeVote.montant.toLocaleString("fr-FR")} FCFA
            </Text>
            <Text style={styles.voteTimerLabel}>TEMPS RESTANT</Text>
            <Text style={styles.voteTimer}>
              {pad(voteTime.h)}:{pad(voteTime.m)}:{pad(voteTime.s)}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.voteBtn}
          onPress={() => router.push("/(tabs)/governance")}
          activeOpacity={0.85}
        >
          <Text style={styles.voteBtnText}>Voter maintenant</Text>
        </TouchableOpacity>
      </View>

      {/* ── STOCK CARD ────────────────────────────── */}
      <View style={styles.whiteCard}>
        <View style={styles.cardTopRow}>
          <View style={styles.stockIconBox}>
            <Feather name="layers" size={18} color={c.primary} />
          </View>
          <View style={styles.locationBadge}>
            <Text style={styles.locationBadgeText}>ANIÉ</Text>
          </View>
        </View>
        <Text style={styles.cardTitle}>Stocks Riz Long Grain</Text>
        <Text style={styles.cardSubtitle}>Quantité disponible en entrepôt central</Text>
        <View style={styles.cardValueRow}>
          <Text style={styles.cardBigValue}>450</Text>
          <Text style={styles.cardUnit}> Tonnes</Text>
          <View style={{ flex: 1 }} />
          <View style={styles.trendPill}>
            <Feather name="trending-up" size={12} color={c.income} />
            <Text style={styles.trendText}>+12%</Text>
          </View>
        </View>
        <MiniBar pct={72} color={c.primary} />
      </View>

      {/* ── PRIX DU MARCHÉ ────────────────────────── */}
      <View style={styles.whiteCard}>
        <View style={styles.cardTopRow}>
          <View style={styles.cardTopLeft}>
            <Feather name="trending-up" size={16} color={c.accent} />
          </View>
          <View style={[styles.locationBadge, { backgroundColor: "#fef3c7" }]}>
            <Text style={[styles.locationBadgeText, { color: "#92400e" }]}>RIZ</Text>
          </View>
        </View>
        <Text style={styles.cardTitle}>Cours du Marché</Text>
        <Text style={styles.cardSubtitle}>Valeur temps réel / KG (Togo)</Text>
        <View style={styles.cardValueRow}>
          <Text style={styles.cardBigValue}>550</Text>
          <Text style={styles.cardUnit}> XOF</Text>
          <View style={{ flex: 1 }} />
          <View style={[styles.trendPill, { backgroundColor: "#d1fae5" }]}>
            <Feather name="trending-up" size={12} color={c.income} />
            <Text style={[styles.trendText, { color: c.income }]}>+5.4%</Text>
          </View>
        </View>
        {/* Mini bar chart */}
        <View style={styles.miniBarChart}>
          {[30, 55, 40, 70, 85, 60, 90, 75, 88, 95].map((h, i) => (
            <View
              key={i}
              style={[
                styles.miniBarChartBar,
                {
                  height: h * 0.4,
                  backgroundColor: i >= 7 ? c.primary : c.border,
                },
              ]}
            />
          ))}
        </View>
      </View>

      {/* ── RÉPARTITION ───────────────────────────── */}
      <View style={styles.whiteCard}>
        <Text style={styles.sectionTitle}>Répartition des Dépenses</Text>
        <View style={styles.totalRow}>
          <Text style={styles.totalPct}>100%</Text>
          <Text style={styles.totalLabel}>TOTAL</Text>
        </View>
        {[
          { label: "Semences de Riz & Intrants", pct: 70, color: c.primary },
          { label: "Logistique", pct: 25, color: c.accent },
          { label: "Autres", pct: 5, color: c.border },
        ].map((item) => (
          <View key={item.label} style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={styles.legendLabel}>{item.label}</Text>
            <Text style={styles.legendPct}>{item.pct}%</Text>
          </View>
        ))}
      </View>

      {/* ── ACTIVITÉ RÉCENTE ──────────────────────── */}
      <View style={styles.whiteCard}>
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Activité Récente</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/ledger")}>
            <Text style={styles.voirTout}>Voir tout</Text>
          </TouchableOpacity>
        </View>
        {recentTxs.map((tx) => (
          <View key={tx.id} style={styles.txRow}>
            <View style={[
              styles.txIconCircle,
              { backgroundColor: tx.estDepense ? "#fee2e2" : "#d1fae5" },
            ]}>
              <Feather
                name={tx.estDepense ? "arrow-up-right" : "arrow-down-left"}
                size={14}
                color={tx.estDepense ? c.expense : c.income}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.txDesc} numberOfLines={1}>{tx.description}</Text>
              <Text style={styles.txMeta}>{tx.date} · {tx.heure}</Text>
            </View>
            <View style={styles.txRight}>
              <Text style={[styles.txAmount, { color: tx.estDepense ? c.expense : c.income }]}>
                {tx.estDepense ? "-" : "+"}{(tx.montant / 1000).toFixed(0)}k
              </Text>
              <View style={[styles.txDot, { backgroundColor: tx.estDepense ? c.expense : c.income }]} />
            </View>
          </View>
        ))}
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: c.background },
  scroll: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },

  // ── Hero ──
  heroCard: {
    backgroundColor: c.heroGradientStart,
    borderRadius: 24,
    padding: 22,
    marginBottom: 4,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  heroLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  heroLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#4ade80",
  },
  livePillText: {
    color: "#ffffff",
    fontSize: 8,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
    lineHeight: 10,
  },
  heroAmount: {
    color: "#ffffff",
    fontSize: 42,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
    lineHeight: 48,
  },
  heroFcfa: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    marginBottom: 14,
  },
  heroAddrRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0,0,0,0.2)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  heroAddr: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    letterSpacing: 1,
  },
  heroSecured: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    letterSpacing: 0.2,
    marginBottom: 10,
  },

  mmConnectBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  mmConnectText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: c.primary,
  },
  mmConnected: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(0,0,0,0.25)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 14,
  },
  mmConnectedText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.85)",
    flex: 1,
  },
  mmRoleBadge: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  mmRoleBadgeMembre: {
    backgroundColor: "rgba(74,222,128,0.25)",
  },
  mmRoleBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: "#ffffff",
  },
  mmDisconnect: {
    padding: 4,
  },

  heroBtns: {
    flexDirection: "row",
    gap: 12,
  },
  heroBtnPrimary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#e8f5ee",
    borderRadius: 14,
    paddingVertical: 14,
  },
  heroBtnPrimaryText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: c.primary,
  },
  heroBtnOutline: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.25)",
  },
  heroBtnOutlineText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#ffffff",
  },

  // ── Vote ──
  voteCard: {
    backgroundColor: "#fef3c7",
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  voteLeft: {
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
  },
  voteIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#fde68a",
    alignItems: "center",
    justifyContent: "center",
  },
  voteTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#78350f",
    marginBottom: 2,
  },
  voteDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#92400e",
    lineHeight: 17,
    marginBottom: 8,
  },
  voteTimerLabel: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    color: "#b45309",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  voteTimer: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: "#78350f",
    letterSpacing: 2,
  },
  voteBtn: {
    backgroundColor: "#3d2c0a",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  voteBtnText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#fef3c7",
  },

  // ── White cards ──
  whiteCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: c.cardBorder,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardTopLeft: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#fef3c7",
    alignItems: "center",
    justifyContent: "center",
  },
  stockIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: c.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  locationBadge: {
    backgroundColor: "#1a1a18",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  locationBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    color: "#ffffff",
    letterSpacing: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: c.foreground,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: c.mutedForeground,
    marginBottom: 12,
  },
  cardValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 12,
  },
  cardBigValue: {
    fontSize: 42,
    fontFamily: "Inter_700Bold",
    color: c.foreground,
    letterSpacing: -1,
  },
  cardUnit: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    color: c.mutedForeground,
    marginBottom: 4,
  },
  trendPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#dcfce7",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: "flex-end",
    marginBottom: 4,
  },
  trendText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: c.income,
  },
  miniBarWrap: {
    height: 4,
    backgroundColor: c.muted,
    borderRadius: 2,
    overflow: "hidden",
  },
  miniBarFill: {
    height: "100%",
    borderRadius: 2,
  },
  miniBarChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
    height: 40,
    marginTop: 8,
  },
  miniBarChartBar: {
    flex: 1,
    borderRadius: 3,
    minHeight: 4,
  },

  // ── Répartition ──
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: c.foreground,
    marginBottom: 14,
  },
  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  voirTout: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: c.primary,
  },
  totalRow: {
    alignItems: "center",
    marginBottom: 20,
  },
  totalPct: {
    fontSize: 56,
    fontFamily: "Inter_700Bold",
    color: c.foreground,
    letterSpacing: -2,
  },
  totalLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: c.mutedForeground,
    letterSpacing: 2,
    marginTop: -8,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: c.foreground,
  },
  legendPct: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: c.mutedForeground,
  },

  // ── Transactions ──
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
  },
  txIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  txDesc: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: c.foreground,
  },
  txMeta: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: c.mutedForeground,
    marginTop: 1,
  },
  txRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  txAmount: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  txDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
