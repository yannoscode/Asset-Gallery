import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import { CONTRACT_ADDRESS } from "@/constants/blockchain";
import { useBlockchainContext } from "@/hooks/BlockchainContext";

const c = colors.light;

const CATEGORIES = [
  { key: "Semences", label: "Semences" },
  { key: "Equipement", label: "Équipement" },
  { key: "Maintenance", label: "Maintenance" },
  { key: "Logistique", label: "Logistique" },
  { key: "Formation", label: "Formation" },
  { key: "Autre", label: "Autre" },
];

const DELAIS = [
  { value: "3", label: "3 jours" },
  { value: "7", label: "7 jours" },
  { value: "14", label: "14 jours" },
];

type Step = "form" | "confirm" | "submitting" | "success" | "error";

export default function AddScreen() {
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bc = useBlockchainContext();

  const [step, setStep] = useState<Step>("form");
  const [txHash, setTxHash] = useState("");
  const [txError, setTxError] = useState("");

  const [beneficiaire, setBeneficiaire] = useState("");
  const [montant, setMontant] = useState("");
  const [description, setDescription] = useState("");
  const [categorie, setCategorie] = useState("Semences");
  const [delai, setDelai] = useState("7");
  const [notes, setNotes] = useState("");

  const addrValid = /^0x[0-9a-fA-F]{40}$/.test(beneficiaire);
  const isFormValid = addrValid && montant && Number(montant) > 0 && description;

  const handleSubmit = async () => {
    if (bc.status !== "connected") {
      bc.connect();
      return;
    }
    setStep("submitting");
    try {
      const desc = `[${categorie}] ${description}${notes ? " — " + notes : ""}`;
      const hash = await bc.proposerDepense(beneficiaire, Number(montant), desc, Number(delai));
      setTxHash(hash);
      setStep("success");
    } catch (e: any) {
      setTxError(e.reason || e.message?.slice(0, 120) || "Erreur inconnue");
      setStep("error");
    }
  };

  const reset = () => {
    setStep("form");
    setTxHash("");
    setTxError("");
    setBeneficiaire("");
    setMontant("");
    setDescription("");
    setCategorie("Semences");
    setDelai("7");
    setNotes("");
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: topPadding }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Proposer une Dépense</Text>
      <Text style={styles.subtitle}>
        Soumettez une proposition au vote via le contrat intelligent CoopLedger
      </Text>

      {/* MetaMask Connect Banner */}
      {bc.status !== "connected" && (
        <TouchableOpacity style={styles.connectBanner} onPress={bc.connect} activeOpacity={0.85}>
          <View style={styles.connectBannerLeft}>
            <Feather name="alert-circle" size={18} color="#92400e" />
            <View>
              <Text style={styles.connectBannerTitle}>MetaMask requis pour soumettre</Text>
              <Text style={styles.connectBannerSub}>
                {bc.status === "connecting" ? "Connexion en cours…" : "Appuyez pour connecter MetaMask"}
              </Text>
            </View>
          </View>
          {bc.status === "connecting"
            ? <ActivityIndicator size="small" color="#92400e" />
            : <Feather name="chevron-right" size={18} color="#92400e" />
          }
        </TouchableOpacity>
      )}

      {bc.error ? (
        <View style={styles.errorBanner}>
          <Feather name="x-circle" size={15} color="#dc2626" />
          <Text style={styles.errorText}>{bc.error}</Text>
        </View>
      ) : null}

      {/* Connected Badge */}
      {bc.status === "connected" && bc.data && (
        <View style={styles.connectedBadge}>
          <Feather name="check-circle" size={14} color={c.primary} />
          <Text style={styles.connectedAddr}>
            {bc.data.userAddress.slice(0, 8)}…{bc.data.userAddress.slice(-6)}
          </Text>
          <View style={[styles.rolePill, bc.data.isMembre ? styles.rolePillMembre : styles.rolePillGuest]}>
            <Text style={[styles.rolePillText, bc.data.isMembre ? styles.rolePillTextMembre : styles.rolePillTextGuest]}>
              {bc.data.isMembre ? "Membre ✓" : "Non-membre"}
            </Text>
          </View>
        </View>
      )}

      {/* FORM */}
      {step === "form" && (
        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Adresse Bénéficiaire (Ethereum) *</Text>
            <TextInput
              style={[styles.input, !beneficiaire ? {} : addrValid ? styles.inputValid : styles.inputError]}
              placeholder="0x742d35Cc..."
              placeholderTextColor={c.mutedForeground}
              value={beneficiaire}
              onChangeText={setBeneficiaire}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {beneficiaire.length > 0 && !addrValid && (
              <Text style={styles.fieldError}>Adresse Ethereum invalide (doit commencer par 0x)</Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Montant (FCFA) *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 450000"
              placeholderTextColor={c.mutedForeground}
              value={montant}
              onChangeText={setMontant}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Achat 5 tonnes d'engrais NPK saison A"
              placeholderTextColor={c.mutedForeground}
              value={description}
              onChangeText={setDescription}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Catégorie</Text>
            <View style={styles.chipRow}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.key}
                  style={[styles.chip, categorie === cat.key && styles.chipActive]}
                  onPress={() => setCategorie(cat.key)}
                >
                  <Text style={[styles.chipText, categorie === cat.key && styles.chipTextActive]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Délai de vote</Text>
            <View style={styles.chipRow}>
              {DELAIS.map((d) => (
                <TouchableOpacity
                  key={d.value}
                  style={[styles.chip, delai === d.value && styles.chipActive]}
                  onPress={() => setDelai(d.value)}
                >
                  <Text style={[styles.chipText, delai === d.value && styles.chipTextActive]}>
                    {d.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Notes (optionnel)</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: "top", paddingTop: 12 }]}
              placeholder="Détails supplémentaires pour les membres…"
              placeholderTextColor={c.mutedForeground}
              value={notes}
              onChangeText={setNotes}
              multiline
            />
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, !isFormValid && styles.submitBtnDisabled]}
            onPress={() => isFormValid && setStep("confirm")}
            activeOpacity={0.85}
          >
            <Feather name="arrow-right" size={16} color="#fff" />
            <Text style={styles.submitBtnText}>Continuer</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* CONFIRM */}
      {step === "confirm" && (
        <View style={styles.confirmCard}>
          <View style={styles.confirmHeader}>
            <Feather name="shield" size={18} color={c.primary} />
            <Text style={styles.confirmTitle}>Confirmation Blockchain</Text>
          </View>
          <Text style={styles.confirmSub}>
            MetaMask va s'ouvrir pour signer. Cette opération sera immuable sur Sepolia.
          </Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Montant</Text>
            <Text style={styles.summaryAmount}>{Number(montant).toLocaleString("fr-FR")} FCFA</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Catégorie</Text>
            <Text style={styles.summaryValue}>{categorie}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Description</Text>
            <Text style={styles.summaryValue}>{description}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Délai vote</Text>
            <Text style={styles.summaryValue}>{delai} jours</Text>
          </View>
          <View style={[styles.summaryRow, { flexDirection: "column", gap: 4 }]}>
            <Text style={styles.summaryLabel}>Bénéficiaire</Text>
            <Text style={[styles.summaryValue, { fontFamily: "Inter_400Regular", fontSize: 11 }]}>{beneficiaire}</Text>
          </View>
          <View style={[styles.summaryRow, { flexDirection: "column", gap: 4 }]}>
            <Text style={styles.summaryLabel}>Contrat CoopLedger</Text>
            <Text style={[styles.summaryValue, { fontFamily: "Inter_400Regular", fontSize: 11 }]}>{CONTRACT_ADDRESS}</Text>
          </View>

          <View style={styles.confirmBtns}>
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep("form")}>
              <Text style={styles.backBtnText}>Retour</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.submitBtn, { flex: 1, marginTop: 0 }]}
              onPress={handleSubmit}
              activeOpacity={0.85}
            >
              <Feather name="zap" size={15} color="#fff" />
              <Text style={styles.submitBtnText}>
                {bc.status !== "connected" ? "Connecter & Signer" : "Signer avec MetaMask"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* SUBMITTING */}
      {step === "submitting" && (
        <View style={styles.centerCard}>
          <ActivityIndicator size="large" color={c.primary} />
          <Text style={styles.centerTitle}>En attente de MetaMask…</Text>
          <Text style={styles.centerSub}>Signez dans MetaMask, puis attendez la confirmation réseau</Text>
        </View>
      )}

      {/* SUCCESS */}
      {step === "success" && (
        <View style={[styles.centerCard, { borderColor: "#bbf7d0" }]}>
          <View style={styles.successCircle}>
            <Feather name="check-circle" size={40} color={c.income} />
          </View>
          <Text style={styles.centerTitle}>Proposition Soumise !</Text>
          <Text style={styles.centerSub}>La proposition est maintenant en vote sur Sepolia.</Text>

          <View style={styles.hashBox}>
            <Text style={styles.hashLabel}>HASH DE TRANSACTION</Text>
            <Text style={styles.hashValue}>{txHash.slice(0, 20)}…{txHash.slice(-10)}</Text>
            <TouchableOpacity
              onPress={() => Linking.openURL(`https://sepolia.etherscan.io/tx/${txHash}`)}
            >
              <Text style={styles.etherscanLink}>Voir sur Etherscan →</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={reset} activeOpacity={0.85}>
            <Text style={styles.submitBtnText}>Nouvelle Proposition</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ERROR */}
      {step === "error" && (
        <View style={[styles.centerCard, { borderColor: "#fecaca" }]}>
          <Feather name="alert-triangle" size={40} color="#dc2626" />
          <Text style={styles.centerTitle}>Transaction Échouée</Text>
          <Text style={styles.centerSub}>{txError}</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep("confirm")}>
            <Text style={styles.backBtnText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: c.background },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", color: c.foreground, marginBottom: 4 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", color: c.mutedForeground, marginBottom: 20, lineHeight: 18 },

  connectBanner: {
    backgroundColor: "#fef3c7", borderWidth: 1, borderColor: "#fde68a",
    borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center",
    justifyContent: "space-between", marginBottom: 12,
  },
  connectBannerLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  connectBannerTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#92400e" },
  connectBannerSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#b45309" },

  errorBanner: {
    backgroundColor: "#fee2e2", borderWidth: 1, borderColor: "#fecaca",
    borderRadius: 10, padding: 10, flexDirection: "row", alignItems: "center",
    gap: 8, marginBottom: 12,
  },
  errorText: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#dc2626", flex: 1 },

  connectedBadge: {
    flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: "#f0fdf4", borderWidth: 1, borderColor: "#bbf7d0",
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 16,
  },
  connectedAddr: { fontSize: 12, fontFamily: "Inter_500Medium", color: c.foreground, flex: 1 },
  rolePill: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  rolePillMembre: { backgroundColor: "#dcfce7" },
  rolePillGuest: { backgroundColor: "#fef3c7" },
  rolePillText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  rolePillTextMembre: { color: "#166534" },
  rolePillTextGuest: { color: "#92400e" },

  form: { gap: 18 },
  field: { gap: 8 },
  label: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: c.mutedForeground, textTransform: "uppercase", letterSpacing: 0.8 },
  input: {
    backgroundColor: c.card, borderWidth: 1.5, borderColor: c.border,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 14, fontFamily: "Inter_400Regular", color: c.foreground,
  },
  inputValid: { borderColor: "#86efac" },
  inputError: { borderColor: "#fca5a5" },
  fieldError: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#dc2626" },

  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: c.card, borderWidth: 1, borderColor: c.border,
  },
  chipActive: { backgroundColor: c.primary, borderColor: c.primary },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium", color: c.mutedForeground },
  chipTextActive: { color: "#fff" },

  submitBtn: {
    backgroundColor: c.primary, borderRadius: 14, paddingVertical: 15,
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 8,
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },

  confirmCard: {
    backgroundColor: c.card, borderRadius: 16, padding: 20, gap: 12,
    borderWidth: 1.5, borderColor: "#bbf7d0",
  },
  confirmHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 },
  confirmTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: c.primary },
  confirmSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: c.mutedForeground, lineHeight: 17, marginBottom: 8 },

  summaryRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start",
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.border,
  },
  summaryLabel: { fontSize: 12, fontFamily: "Inter_500Medium", color: c.mutedForeground },
  summaryAmount: { fontSize: 18, fontFamily: "Inter_700Bold", color: c.foreground },
  summaryValue: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: c.foreground, textAlign: "right", maxWidth: "60%" as any },

  confirmBtns: { flexDirection: "row", gap: 10, marginTop: 8 },
  backBtn: {
    borderWidth: 1.5, borderColor: c.border, borderRadius: 12, paddingVertical: 14,
    paddingHorizontal: 18, alignItems: "center", justifyContent: "center",
  },
  backBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: c.foreground },

  centerCard: {
    backgroundColor: c.card, borderRadius: 16, padding: 32, alignItems: "center",
    gap: 12, borderWidth: 1, borderColor: c.border, marginTop: 8,
  },
  successCircle: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: "#f0fdf4",
    alignItems: "center", justifyContent: "center",
  },
  centerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: c.foreground, textAlign: "center" },
  centerSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: c.mutedForeground, textAlign: "center", lineHeight: 18 },

  hashBox: {
    backgroundColor: c.muted, borderRadius: 10, padding: 14, alignItems: "center", gap: 4, width: "100%" as any,
  },
  hashLabel: { fontSize: 9, fontFamily: "Inter_700Bold", color: c.mutedForeground, letterSpacing: 1, textTransform: "uppercase" },
  hashValue: { fontSize: 12, fontFamily: "Inter_400Regular", color: c.foreground },
  etherscanLink: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: c.primary, marginTop: 4 },
});
