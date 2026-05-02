import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import colors from "@/constants/colors";

interface Props {
  txHash?: string;
  small?: boolean;
}

export function BlockchainBadge({ txHash, small }: Props) {
  const c = colors.light;
  return (
    <View style={[styles.badge, small && styles.badgeSmall]}>
      <Feather name="shield" size={small ? 9 : 11} color={c.blockchainBadgeText} />
      <Text style={[styles.text, small && styles.textSmall]}>
        BLOCKCHAIN VERIFIED
      </Text>
      {txHash && !small && (
        <Text style={styles.hash}>{txHash.slice(0, 12)}...</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.light.blockchainBadge,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  badgeSmall: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  text: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    color: colors.light.blockchainBadgeText,
    letterSpacing: 0.5,
  },
  textSmall: {
    fontSize: 8,
  },
  hash: {
    fontSize: 8,
    fontFamily: "Inter_400Regular",
    color: colors.light.blockchainBadgeText,
    opacity: 0.7,
  },
});
