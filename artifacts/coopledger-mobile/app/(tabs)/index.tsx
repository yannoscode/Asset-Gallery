import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlockchainBadge } from "@/components/BlockchainBadge";
import { TransactionItem } from "@/components/TransactionItem";
import colors from "@/constants/colors";
import { COOP_STATS, TRANSACTIONS, VOTE_PROPOSALS } from "@/constants/data";

export default function HomeScreen() {
  const c = colors.light;
  const insets = useSafeAreaInsets();
  const [pulseAnim] = useState(new Animated.Value(1));
  const [voteTimeLeft, setVoteTimeLeft] = useState({ hours: 14, minutes: 22, seconds: 5 });

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setVoteTimeLeft((prev) => {
        let { hours, minutes, seconds } = prev;
        seconds -= 1;
        if (seconds < 0) { seconds = 59; minutes -= 1; }
        if (minutes < 0) { minutes = 59; hours -= 1; }
        if (hours < 0) hours = 0;
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");
  const recentTxs = TRANSACTIONS.slice(0, 4);
  const activeVote = VOTE_PROPOSALS[0];

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { paddingTop: topPadding }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.coopName}>Femmes Vaillantes d'Anié</Text>
          <Text style={styles.headerSub}>Tableau de bord</Text>
        </View>
        <View style={styles.liveRow}>
          <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
          <Text style={styles.liveText}>LIVE BLOCKCHAIN</Text>
        </View>
      </View>

      {/* Solde Hero */}
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>SOLDE COOPÉRATIF</Text>
        <Text style={styles.heroAmount}>
          {COOP_STATS.solde.toLocaleString("fr-FR")}
        </Text>
        <Text style={styles.heroCurrency}>FCFA</Text>
        <Text style={styles.heroAddress}>
          Secured by CL Protocol · {COOP_STATS.contractAddress}
        </Text>

        <View style={styles.heroStats}>
          <View style={styles.heroStatItem}>
            <Feather name="arrow-down-left" size={14} color="#86efac" />
            <Text style={styles.heroStatValue}>
              +{(COOP_STATS.totalEntrees / 1000000).toFixed(1)}M
            </Text>
            <Text style={styles.heroStatLabel}>Entrées</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStatItem}>
            <Feather name="arrow-up-right" size={14} color="#fca5a5" />
            <Text style={styles.heroStatValue}>
              -{(COOP_STATS.totalDepenses / 1000000).toFixed(1)}M
            </Text>
            <Text style={styles.heroStatLabel}>Dépenses</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStatItem}>
            <Feather name="activity" size={14} color="rgba(255,255,255,0.6)" />
            <Text style={styles.heroStatValue}>{COOP_STATS.operationsMois}</Text>
            <Text style={styles.heroStatLabel}>Ops/mois</Text>
          </View>
        </View>
      </View>

      {/* Active Vote Banner */}
      <View style={styles.voteBanner}>
        <View style={styles.voteBannerLeft}>
          <View style={styles.voteIconWrap}>
            <Feather name="check-square" size={18} color={c.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.voteBannerLabel}>Vote en cours</Text>
            <Text style={styles.voteBannerTitle} numberOfLines={1}>
              {activeVote.titre}
            </Text>
          </View>
        </View>
        <View style={styles.voteTimer}>
          <Text style={styles.voteTimerText}>
            {pad(voteTimeLeft.hours)}:{pad(voteTimeLeft.minutes)}:{pad(voteTimeLeft.seconds)}
          </Text>
          <Text style={styles.voteTimerLabel}>restant</Text>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Feather name="users" size={16} color={c.primary} />
          <Text style={styles.statValue}>{COOP_STATS.membresActifs}</Text>
          <Text style={styles.statLabel}>Membres</Text>
        </View>
        <View style={styles.statCard}>
          <Feather name="vote" size={16} color={c.primary} />
          <Text style={styles.statValue}>{COOP_STATS.votesActifs}</Text>
          <Text style={styles.statLabel}>Votes actifs</Text>
        </View>
        <View style={styles.statCard}>
          <Feather name="percent" size={16} color={c.primary} />
          <Text style={styles.statValue}>{COOP_STATS.quorumMoyen}%</Text>
          <Text style={styles.statLabel}>Quorum moyen</Text>
        </View>
      </View>

      {/* Recent Transactions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Activité Récente</Text>
        <View style={styles.card}>
          {recentTxs.map((tx) => (
            <TransactionItem key={tx.id} transaction={tx} />
          ))}
        </View>
        <BlockchainBadge />
      </View>

      <View style={{ height: Platform.OS === "web" ? 34 : 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 16,
  },
  coopName: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  headerSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
    marginTop: 2,
  },
  liveRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.light.card,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#22c55e",
  },
  liveText: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    color: colors.light.blockchainBadgeText,
    letterSpacing: 0.5,
  },
  heroCard: {
    backgroundColor: colors.light.heroGradientStart,
    borderRadius: colors.radius + 4,
    padding: 24,
    marginBottom: 16,
  },
  heroLabel: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  heroAmount: {
    color: "#ffffff",
    fontSize: 40,
    fontFamily: "Inter_700Bold",
    marginTop: 6,
    letterSpacing: -1,
  },
  heroCurrency: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  heroAddress: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginTop: 10,
    letterSpacing: 0.3,
  },
  heroStats: {
    flexDirection: "row",
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.15)",
  },
  heroStatItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  heroStatValue: {
    color: "#ffffff",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  heroStatLabel: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
  heroStatDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.15)",
    marginHorizontal: 8,
  },
  voteBanner: {
    backgroundColor: "#fefce8",
    borderWidth: 1,
    borderColor: "#fde68a",
    borderRadius: colors.radius,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 12,
  },
  voteBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  voteIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#fef3c7",
    alignItems: "center",
    justifyContent: "center",
  },
  voteBannerLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: "#92400e",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  voteBannerTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#78350f",
    marginTop: 2,
  },
  voteTimer: {
    alignItems: "center",
  },
  voteTimerText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#92400e",
    letterSpacing: 1,
  },
  voteTimerLabel: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    color: "#b45309",
    marginTop: 1,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.light.card,
    borderRadius: colors.radius,
    padding: 14,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.light.cardBorder,
  },
  statValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
    textAlign: "center",
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  card: {
    backgroundColor: colors.light.card,
    borderRadius: colors.radius,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.light.cardBorder,
  },
});
