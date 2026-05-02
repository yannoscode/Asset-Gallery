import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { COOP_STATS, MEMBERS } from "@/constants/data";

export default function ProfileScreen() {
  const c = colors.light;
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const treasurer = MEMBERS.find((m) => m.role === "Trésorière")!;

  return (
    <ScrollView
      style={[styles.container, { paddingTop: topPadding }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Membres</Text>
        <Text style={styles.subtitle}>Coopérative — Femmes Vaillantes d'Anié</Text>
      </View>

      {/* Contract Card */}
      <View style={styles.contractCard}>
        <View style={styles.contractHeader}>
          <Feather name="link" size={14} color={c.primaryForeground} />
          <Text style={styles.contractTitle}>Smart Contract</Text>
        </View>
        <Text style={styles.contractAddress}>{COOP_STATS.contractAddress}</Text>
        <Text style={styles.contractNetwork}>{COOP_STATS.network}</Text>
        <View style={styles.contractRow}>
          <View style={styles.contractStat}>
            <Text style={styles.contractStatValue}>{COOP_STATS.membresActifs}</Text>
            <Text style={styles.contractStatLabel}>Membres actifs</Text>
          </View>
          <View style={styles.contractStatDivider} />
          <View style={styles.contractStat}>
            <Text style={styles.contractStatValue}>{COOP_STATS.operationsMois}</Text>
            <Text style={styles.contractStatLabel}>Transactions</Text>
          </View>
          <View style={styles.contractStatDivider} />
          <View style={styles.contractStat}>
            <Text style={styles.contractStatValue}>{COOP_STATS.votesActifs}</Text>
            <Text style={styles.contractStatLabel}>Votes actifs</Text>
          </View>
        </View>
      </View>

      {/* Treasurer */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Trésorerie</Text>
        <View style={styles.memberCard}>
          <View style={[styles.memberAvatar, styles.avatarTreasurer]}>
            <Text style={styles.avatarText}>
              {treasurer.nom.split(" ").map((w) => w[0]).join("").slice(0, 2)}
            </Text>
          </View>
          <View style={styles.memberInfo}>
            <Text style={styles.memberName}>{treasurer.nom}</Text>
            <View style={styles.roleTag}>
              <Feather name="key" size={10} color={c.primary} />
              <Text style={styles.roleTagText}>{treasurer.role}</Text>
            </View>
            <Text style={styles.memberWallet}>{treasurer.adresseWallet}</Text>
            <Text style={styles.memberPhone}>{treasurer.telephone}</Text>
          </View>
        </View>
      </View>

      {/* Members */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Membres ({MEMBERS.filter((m) => m.role === "Membre").length})
        </Text>
        <View style={styles.membersCard}>
          {MEMBERS.filter((m) => m.role === "Membre").map((member, index, arr) => (
            <View
              key={member.id}
              style={[
                styles.memberRow,
                index < arr.length - 1 && styles.memberRowBorder,
              ]}
            >
              <View style={styles.memberRowAvatar}>
                <Text style={styles.memberRowAvatarText}>
                  {member.nom.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                </Text>
              </View>
              <View style={styles.memberRowInfo}>
                <Text style={styles.memberRowName}>{member.nom}</Text>
                <Text style={styles.memberRowWallet}>{member.adresseWallet}</Text>
              </View>
              <View style={styles.memberRowMeta}>
                <Text style={styles.memberRowDate}>depuis {member.dateAdhesion}</Text>
                <Feather name="check-circle" size={14} color={c.income} />
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Blockchain Info */}
      <View style={styles.blockchainInfo}>
        <Feather name="shield" size={18} color={c.primary} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.blockchainInfoTitle}>Sécurité Blockchain</Text>
          <Text style={styles.blockchainInfoText}>
            Chaque transaction est immuable et vérifiable sur la chaîne publique Ethereum Sepolia pour garantir une transparence totale.
          </Text>
          <Text style={styles.blockchainInfoLink}>
            Vérifier sur Etherscan.io →
          </Text>
        </View>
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
    paddingVertical: 16,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
    marginTop: 3,
  },
  contractCard: {
    backgroundColor: colors.light.primary,
    borderRadius: colors.radius + 4,
    padding: 18,
    marginBottom: 20,
    gap: 4,
  },
  contractHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  contractTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.7)",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  contractAddress: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#ffffff",
    letterSpacing: 1,
  },
  contractNetwork: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.5)",
    marginBottom: 10,
  },
  contractRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.15)",
    paddingTop: 12,
  },
  contractStat: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  contractStatValue: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#ffffff",
  },
  contractStatLabel: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.5)",
    textAlign: "center",
  },
  contractStatDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  section: {
    marginBottom: 20,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  memberCard: {
    backgroundColor: colors.light.card,
    borderRadius: colors.radius,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    borderWidth: 1,
    borderColor: colors.light.cardBorder,
  },
  memberAvatar: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTreasurer: {
    backgroundColor: colors.light.secondary,
    borderWidth: 2,
    borderColor: colors.light.primary,
  },
  avatarText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: colors.light.primary,
  },
  memberInfo: {
    flex: 1,
    gap: 5,
  },
  memberName: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  roleTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.light.secondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  roleTagText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: colors.light.primary,
  },
  memberWallet: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
    fontVariant: ["tabular-nums"] as any,
  },
  memberPhone: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: colors.light.foreground,
  },
  membersCard: {
    backgroundColor: colors.light.card,
    borderRadius: colors.radius,
    borderWidth: 1,
    borderColor: colors.light.cardBorder,
    overflow: "hidden",
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  memberRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  memberRowAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.light.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  memberRowAvatarText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: colors.light.mutedForeground,
  },
  memberRowInfo: {
    flex: 1,
    gap: 2,
  },
  memberRowName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: colors.light.foreground,
  },
  memberRowWallet: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
  },
  memberRowMeta: {
    alignItems: "flex-end",
    gap: 4,
  },
  memberRowDate: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
  },
  blockchainInfo: {
    backgroundColor: colors.light.secondary,
    borderRadius: colors.radius,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    borderWidth: 1,
    borderColor: "#bbf7d0",
  },
  blockchainInfoTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: colors.light.primary,
  },
  blockchainInfoText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: colors.light.foreground,
    lineHeight: 17,
  },
  blockchainInfoLink: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: colors.light.primary,
  },
});
