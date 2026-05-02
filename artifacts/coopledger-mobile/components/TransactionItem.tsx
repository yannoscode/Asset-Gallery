import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { BlockchainBadge } from "@/components/BlockchainBadge";
import colors from "@/constants/colors";
import type { Transaction } from "@/constants/data";

interface Props {
  transaction: Transaction;
}

export function TransactionItem({ transaction: tx }: Props) {
  const c = colors.light;
  const isEntree = !tx.estDepense;

  return (
    <View style={styles.container}>
      <View style={[styles.iconWrap, isEntree ? styles.entreeIcon : styles.sortieIcon]}>
        <Feather
          name={isEntree ? "arrow-down-left" : "arrow-up-right"}
          size={16}
          color={isEntree ? c.income : c.expense}
        />
      </View>

      <View style={styles.info}>
        <Text style={styles.description} numberOfLines={1}>
          {tx.description}
        </Text>
        <Text style={styles.meta}>
          {tx.partenaire} · {tx.date} · {tx.heure}
        </Text>
        <BlockchainBadge txHash={tx.txHash} small />
      </View>

      <View style={styles.amountWrap}>
        <Text style={[styles.amount, isEntree ? styles.entreeText : styles.sortieText]}>
          {isEntree ? "+" : "−"}
          {tx.montant.toLocaleString("fr-FR")}
        </Text>
        <Text style={styles.currency}>FCFA</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  entreeIcon: {
    backgroundColor: colors.light.incomeBackground,
  },
  sortieIcon: {
    backgroundColor: colors.light.expenseBackground,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  description: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: colors.light.foreground,
  },
  meta: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
  },
  amountWrap: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  entreeText: {
    color: colors.light.income,
  },
  sortieText: {
    color: colors.light.expense,
  },
  currency: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
    marginTop: 1,
  },
});
