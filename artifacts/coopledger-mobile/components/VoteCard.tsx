import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import colors from "@/constants/colors";
import type { VoteProposal } from "@/constants/data";

interface Props {
  proposal: VoteProposal;
  imageSource?: ImageSourcePropType;
  onVote: (id: string, vote: "oui" | "non") => void;
}

export function VoteCard({ proposal, imageSource, onVote }: Props) {
  const c = colors.light;
  const [timeLeft, setTimeLeft] = useState({
    days: proposal.joursRestants,
    hours: 14,
    minutes: 22,
    seconds: 5,
  });
  const [voted, setVoted] = useState<"oui" | "non" | null>(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        let { days, hours, minutes, seconds } = prev;
        seconds -= 1;
        if (seconds < 0) { seconds = 59; minutes -= 1; }
        if (minutes < 0) { minutes = 59; hours -= 1; }
        if (hours < 0) { hours = 23; days -= 1; }
        if (days < 0) return prev;
        return { days, hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleVote = (v: "oui" | "non") => {
    if (voted) return;
    setVoted(v);
    onVote(proposal.id, v);
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
  };

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
      {imageSource && (
        <Image source={imageSource} style={styles.image} resizeMode="cover" />
      )}

      {!imageSource && (
        <View style={styles.imagePlaceholder} />
      )}

      <View style={styles.imageBadgeRow}>
        <View style={styles.voteBadge}>
          <Text style={styles.voteBadgeText}>Vote en cours</Text>
        </View>
        {proposal.isNew && (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>Nouveau</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text style={styles.montant}>
          {proposal.montant.toLocaleString("fr-FR")} FCFA
        </Text>
        <Text style={styles.titre}>{proposal.titre}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {proposal.description}
        </Text>

        <View style={styles.timerRow}>
          <Feather name="clock" size={12} color={c.mutedForeground} />
          <Text style={styles.timerText}>
            {timeLeft.days > 0
              ? `${timeLeft.days}j ${pad(timeLeft.hours)}h ${pad(timeLeft.minutes)}m`
              : `${pad(timeLeft.hours)}:${pad(timeLeft.minutes)}:${pad(timeLeft.seconds)}`} restants
          </Text>
        </View>

        <View style={styles.participationRow}>
          <Text style={styles.participationLabel}>
            Participation actuelle: {proposal.participation}%
          </Text>
        </View>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min(proposal.participation, 100)}%` as any },
            ]}
          />
        </View>

        {voted ? (
          <View style={styles.votedRow}>
            <Feather name="check-circle" size={16} color={c.income} />
            <Text style={styles.votedText}>
              Vote "{voted === "oui" ? "OUI" : "NON"}" enregistré sur la blockchain
            </Text>
          </View>
        ) : (
          <View style={styles.voteButtons}>
            <TouchableOpacity
              style={[styles.voteBtn, styles.ouiBtn]}
              onPress={() => handleVote("oui")}
              activeOpacity={0.8}
            >
              <Feather name="thumbs-up" size={14} color="#ffffff" />
              <Text style={styles.voteBtnText}>OUI</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.voteBtn, styles.nonBtn]}
              onPress={() => handleVote("non")}
              activeOpacity={0.8}
            >
              <Feather name="thumbs-down" size={14} color={c.foreground} />
              <Text style={[styles.voteBtnText, { color: c.foreground }]}>NON</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.light.card,
    borderRadius: colors.radius,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.light.cardBorder,
  },
  image: {
    width: "100%",
    height: 160,
  },
  imagePlaceholder: {
    width: "100%",
    height: 160,
    backgroundColor: colors.light.muted,
  },
  imageBadgeRow: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    gap: 8,
  },
  voteBadge: {
    backgroundColor: "rgba(26,107,60,0.9)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  voteBadgeText: {
    color: "#ffffff",
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  newBadge: {
    backgroundColor: colors.light.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  newBadgeText: {
    color: "#ffffff",
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  body: {
    padding: 16,
    gap: 8,
  },
  montant: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: colors.light.primary,
  },
  titre: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: colors.light.foreground,
  },
  description: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: colors.light.mutedForeground,
    lineHeight: 18,
  },
  timerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 4,
  },
  timerText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: colors.light.mutedForeground,
  },
  participationRow: {
    marginTop: 4,
  },
  participationLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: colors.light.mutedForeground,
    marginBottom: 6,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.light.muted,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.light.primary,
    borderRadius: 2,
  },
  voteButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  voteBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
  },
  ouiBtn: {
    backgroundColor: colors.light.primary,
  },
  nonBtn: {
    backgroundColor: colors.light.secondary,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  voteBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#ffffff",
  },
  votedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    backgroundColor: colors.light.incomeBackground,
    borderRadius: 8,
    marginTop: 4,
  },
  votedText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: colors.light.blockchainBadgeText,
    flex: 1,
  },
});
