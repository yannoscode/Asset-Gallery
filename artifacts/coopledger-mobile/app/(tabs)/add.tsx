import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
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

const CATEGORIES = ["vente", "achat", "cotisation", "maintenance", "autre"];

export default function AddScreen() {
  const c = colors.light;
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [description, setDescription] = useState("");
  const [montant, setMontant] = useState("");
  const [type, setType] = useState<"entree" | "depense">("entree");
  const [categorie, setCategorie] = useState("vente");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!description || !montant) {
      Alert.alert("Champs manquants", "Veuillez remplir tous les champs.");
      return;
    }
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setDescription("");
      setMontant("");
    }, 3000);
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: topPadding }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Nouvelle Transaction</Text>
      <Text style={styles.subtitle}>Enregistrer une opération sur la blockchain</Text>

      {submitted ? (
        <View style={styles.successCard}>
          <Feather name="check-circle" size={48} color={c.income} />
          <Text style={styles.successTitle}>Transaction soumise !</Text>
          <Text style={styles.successText}>
            Votre transaction a été envoyée pour enregistrement sur la blockchain CoopLedger.
          </Text>
        </View>
      ) : (
        <View style={styles.form}>
          {/* Type selector */}
          <View style={styles.typeRow}>
            <TouchableOpacity
              style={[styles.typeBtn, type === "entree" && styles.typeBtnActive]}
              onPress={() => setType("entree")}
            >
              <Feather name="arrow-down-left" size={16} color={type === "entree" ? "#fff" : c.mutedForeground} />
              <Text style={[styles.typeBtnText, type === "entree" && styles.typeBtnTextActive]}>Entrée</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeBtn, type === "depense" && styles.typeBtnExpense]}
              onPress={() => setType("depense")}
            >
              <Feather name="arrow-up-right" size={16} color={type === "depense" ? "#fff" : c.mutedForeground} />
              <Text style={[styles.typeBtnText, type === "depense" && styles.typeBtnTextActive]}>Dépense</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Vente de riz — Lot B4"
              placeholderTextColor={c.mutedForeground}
              value={description}
              onChangeText={setDescription}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Montant (FCFA)</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              placeholderTextColor={c.mutedForeground}
              value={montant}
              onChangeText={setMontant}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Catégorie</Text>
            <View style={styles.categorieRow}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catChip, categorie === cat && styles.catChipActive]}
                  onPress={() => setCategorie(cat)}
                >
                  <Text style={[styles.catChipText, categorie === cat && styles.catChipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} activeOpacity={0.85}>
            <Feather name="zap" size={16} color="#fff" />
            <Text style={styles.submitBtnText}>Enregistrer sur la blockchain</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const c = colors.light;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: c.background },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", color: c.foreground, marginBottom: 4 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", color: c.mutedForeground, marginBottom: 28 },
  successCard: {
    backgroundColor: c.card,
    borderRadius: 20,
    padding: 40,
    alignItems: "center",
    gap: 16,
    borderWidth: 1,
    borderColor: "#bbf7d0",
  },
  successTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: c.foreground },
  successText: { fontSize: 13, fontFamily: "Inter_400Regular", color: c.mutedForeground, textAlign: "center", lineHeight: 20 },
  form: { gap: 20 },
  typeRow: { flexDirection: "row", gap: 10 },
  typeBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    paddingVertical: 12, borderRadius: 12, backgroundColor: c.muted, borderWidth: 1, borderColor: c.border,
  },
  typeBtnActive: { backgroundColor: c.income, borderColor: c.income },
  typeBtnExpense: { backgroundColor: c.expense, borderColor: c.expense },
  typeBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: c.mutedForeground },
  typeBtnTextActive: { color: "#fff" },
  field: { gap: 8 },
  label: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: c.mutedForeground, textTransform: "uppercase", letterSpacing: 0.8 },
  input: {
    backgroundColor: c.card, borderWidth: 1.5, borderColor: c.border,
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, fontFamily: "Inter_400Regular", color: c.foreground,
  },
  categorieRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: c.card, borderWidth: 1, borderColor: c.border,
  },
  catChipActive: { backgroundColor: c.primary, borderColor: c.primary },
  catChipText: { fontSize: 12, fontFamily: "Inter_500Medium", color: c.mutedForeground },
  catChipTextActive: { color: "#fff" },
  submitBtn: {
    backgroundColor: c.primary, borderRadius: 14, paddingVertical: 16,
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 8,
  },
  submitBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
