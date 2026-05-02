import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { VoteCard } from "@/components/VoteCard";
import colors from "@/constants/colors";
import { COOP_STATS, VOTE_PROPOSALS } from "@/constants/data";

const riceImage = require("../../assets/images/vote_rice.png");
const tractorImage = require("../../assets/images/vote_tractor.png");
const fertilizerImage = require("../../assets/images/vote_fertilizer.png");

const imageMap = {
  rice: riceImage,
  tractor: tractorImage,
  fertilizer: fertilizerImage,
};

export default function GovernanceScreen() {
  const c = colors.light;
  const insets = useSafeAreaInsets();
  const [proposals, setProposals] = useState(VOTE_PROPOSALS);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleVote = (id: string, vote: "oui" | "non") => {
    setProposals((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              votesOui: vote === "oui" ? p.votesOui + 1 : p.votesOui,
              votesNon: vote === "non" ? p.votesNon + 1 : p.votesNon,
              participation: Math.min(
                p.participation + Math.round(100 / COOP_STATS.membresActifs),
                100
              ),
            }
          : p
      )
    );
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: topPadding }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Gouvernance Participative</Text>
        <Text style={styles.subtitle}>
          Prenez part aux décisions de la coopérative et votez pour les projets prioritaires.
        </Text>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>QUORUM MOYEN</Text>
          <Text style={styles.statValue}>{COOP_STATS.quorumMoyen}%</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${COOP_STATS.quorumMoyen}%` as any }]} />
          </View>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>VOTES ACTIFS</Text>
          <Text style={styles.statValue}>{COOP_STATS.votesActifs}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>BUDGET ALLOUÉ</Text>
          <Text style={[styles.statValue, { fontSize: 13 }]}>
            {(COOP_STATS.budgetAlloue / 1000).toFixed(0)}K
          </Text>
          <Text style={styles.statSub}>FCFA</Text>
        </View>
      </View>

      {/* Blockchain Info */}
      <View style={styles.infoBanner}>
        <Feather name="shield" size={16} color={c.blockchainBadgeText} />
        <View style={{ flex: 1 }}>
          <Text style={styles.infoTitle}>Confiance et Securite</Text>
          <Text style={styles.infoText}>
            Chaque vote est enregistré de façon immuable sur la blockchain Ethereum. Transparent et vérifiable par tous.
          </Text>
        </View>
      </View>

      {/* Vote Proposals */}
      <Text style={styles.sectionTitle}>Propositions en cours</Text>
      {proposals.map((proposal) => (
        <VoteCard
          key={proposal.id}
          proposal={proposal}
          imageSource={imageMap[proposal.imageKey]}
          onVote={handleVote}
        />
      ))}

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
    paddingVertical: 16,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
    lineHeight: 18,
    marginTop: 6,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.light.card,
    borderRadius: colors.radius,
    padding: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.light.cardBorder,
  },
  statLabel: {
    fontSize: 8,
    fontFamily: "Inter_600SemiBold",
    color: colors.light.mutedForeground,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  statValue: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  statSub: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
  },
  progressBar: {
    height: 3,
    backgroundColor: colors.light.muted,
    borderRadius: 2,
    overflow: "hidden",
    marginTop: 4,
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.light.primary,
    borderRadius: 2,
  },
  infoBanner: {
    backgroundColor: colors.light.blockchainBadge,
    borderRadius: colors.radius,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#bbf7d0",
  },
  infoTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: colors.light.blockchainBadgeText,
    marginBottom: 3,
  },
  infoText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: colors.light.blockchainBadgeText,
    lineHeight: 16,
    opacity: 0.8,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
    marginBottom: 12,
  },
});
