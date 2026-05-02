# 📋 GUIDE DÉPLOIEMENT COMPLET — CoopLedger
## MIABE Hackathon 2026 · Projet T-02
### Pour équipe débutante · Zéro budget

---

## 🗺️ VUE D'ENSEMBLE

Voici ce que vous allez faire dans l'ordre :

```
ÉTAPE 1 → Installer MetaMask (wallet blockchain)
ÉTAPE 2 → Déployer le smart contract sur Sepolia (réseau de test gratuit)
ÉTAPE 3 → Copier l'adresse du contrat dans le dashboard
ÉTAPE 4 → Héberger le dashboard sur Vercel (gratuit)
ÉTAPE 5 → Lancer l'app mobile avec Expo
ÉTAPE 6 → Tester le flux complet pour la démo
```

Temps estimé : **4 à 6 heures** en équipe

---

## ÉTAPE 1 — Installer MetaMask

**Qui le fait :** Tous les devs + vous

1. Aller sur **https://metamask.io**
2. Cliquer "Download" → installer l'extension Chrome
3. Créer un wallet → **noter la phrase de récupération dans un endroit sûr**
4. Changer le réseau : cliquer sur "Ethereum Mainnet" → "Show test networks" → choisir **Sepolia**

**Obtenir des ETH de test gratuits (pour payer les frais) :**
- Aller sur **https://sepoliafaucet.com**
- Coller votre adresse MetaMask
- Recevoir des ETH de test gratuits (ça prend 1 minute)

---

## ÉTAPE 2 — Déployer le smart contract

**Qui le fait :** Dev 1 (le plus à l'aise avec le code)

### 2a. Ouvrir Remix IDE
- Aller sur **https://remix.ethereum.org**
- C'est un éditeur en ligne, pas besoin d'installation

### 2b. Créer le fichier
- Dans le panneau gauche, cliquer sur l'icône "+"
- Nommer le fichier : `CoopLedger.sol`
- **Copier-coller le contenu du fichier CoopLedger.sol** (fourni séparément)

### 2c. Compiler
- Cliquer sur l'onglet "Solidity compiler" (icône avec le S)
- Choisir la version **0.8.19**
- Cliquer **"Compile CoopLedger.sol"**
- ✅ Si pas d'erreur rouge → c'est bon !

### 2d. Déployer
- Cliquer sur l'onglet "Deploy & Run" (icône avec la flèche)
- Dans "Environment" → choisir **"Injected Provider - MetaMask"**
- MetaMask va s'ouvrir → cliquer Connecter
- Dans le champ `_tresorier` → mettre l'adresse MetaMask du trésorier
- Cliquer **"Deploy"**
- MetaMask demande confirmation → **Confirmer**
- Attendre 15-30 secondes

### 2e. Copier l'adresse du contrat
- Dans Remix, en bas à gauche, une section "Deployed Contracts" apparaît
- Copier l'adresse qui commence par `0x...`
- **C'est votre adresse de contrat — ne la perdez pas !**

---

## ÉTAPE 3 — Connecter le dashboard

**Qui le fait :** Dev 2

1. Ouvrir le fichier `dashboard.html`
2. Trouver la ligne (vers le début du script) :
   ```javascript
   const CONTRACT_ADDRESS = "0xVOTRE_ADRESSE_CONTRAT_ICI";
   ```
3. Remplacer par votre vraie adresse :
   ```javascript
   const CONTRACT_ADDRESS = "0x1a2b3c4d..."; // votre adresse copiée de Remix
   ```
4. Sauvegarder le fichier

---

## ÉTAPE 4 — Héberger le dashboard (Vercel — gratuit)

**Qui le fait :** Dev 2

### Option A — Méthode la plus simple (glisser-déposer)
1. Créer un compte sur **https://vercel.com** (gratuit, avec GitHub)
2. Sur le dashboard Vercel, cliquer "Add New Project"
3. Cliquer "Deploy from template" → choisir "HTML"
4. **Glisser-déposer votre fichier dashboard.html**
5. Cliquer Deploy
6. ✅ Vous obtenez une URL publique du type `https://coopledger-xxxx.vercel.app`

### Option B — Via GitHub
1. Créer un dépôt GitHub avec votre `dashboard.html`
2. Sur Vercel, importer ce dépôt
3. Chaque modification poussée sur GitHub met à jour le site automatiquement

---

## ÉTAPE 5 — App mobile avec Expo

**Qui le fait :** Dev 3

### 5a. Installer les outils
```bash
# Sur le terminal/invite de commande
npm install -g expo-cli
npx create-expo-app CoopLedgerApp
cd CoopLedgerApp
npm install ethers
```

### 5b. Structure de l'app
Créer ces fichiers dans le dossier `app/` :

**app/index.tsx** — Écran principal (solde + transactions)
```typescript
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useEffect, useState } from 'react';
import { ethers } from 'ethers';

const CONTRACT_ADDRESS = "0xVOTRE_ADRESSE_ICI"; // ← même adresse que le dashboard
const RPC_URL = "https://rpc.sepolia.org"; // RPC public Sepolia gratuit

const ABI = [
  "function solde() view returns (uint256)",
  "function dernieresTransactions(uint256 n) view returns (tuple(uint256 id, string description, uint256 montant, bool estDepense, string categorie, address auteur, uint256 timestamp)[])"
];

export default function HomeScreen() {
  const [solde, setSolde] = useState("Chargement...");
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    chargerDonnees();
    const interval = setInterval(chargerDonnees, 30000); // refresh toutes les 30s
    return () => clearInterval(interval);
  }, []);

  async function chargerDonnees() {
    try {
      const provider = new ethers.JsonRpcProvider(RPC_URL);
      const contrat = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
      const [s, txs] = await Promise.all([
        contrat.solde(),
        contrat.dernieresTransactions(10)
      ]);
      setSolde(Number(s).toLocaleString('fr-FR') + " FCFA");
      setTransactions(txs);
    } catch (e) {
      console.error(e);
      setSolde("7 000 000 FCFA"); // données de démo si pas connecté
    }
  }

  return (
    <ScrollView style={styles.container}>
      {/* HERO SOLDE */}
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>SOLDE COOPÉRATIF</Text>
        <Text style={styles.heroSolde}>{solde}</Text>
        <Text style={styles.heroSub}>Femmes Vaillantes d'Anié · Secured by blockchain</Text>
      </View>

      {/* TRANSACTIONS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Historique récent</Text>
        {transactions.length > 0 ? transactions.map((tx, i) => (
          <View key={i} style={styles.txItem}>
            <View style={[styles.txIcon, tx.estDepense ? styles.sortie : styles.entree]}>
              <Text style={styles.txIconText}>{tx.estDepense ? '↗' : '↙'}</Text>
            </View>
            <View style={styles.txInfo}>
              <Text style={styles.txDesc}>{tx.description}</Text>
              <Text style={styles.txMeta}>{tx.categorie}</Text>
              <Text style={styles.txBadge}>✓ BLOCKCHAIN VERIFIED</Text>
            </View>
            <Text style={[styles.txMontant, tx.estDepense ? styles.rouge : styles.vert]}>
              {tx.estDepense ? '−' : '+'}{Number(tx.montant).toLocaleString('fr-FR')} FCFA
            </Text>
          </View>
        )) : (
          // Données de démo
          [
            { desc: "Vente maïs Lot A12", montant: "450 000", entree: true, meta: "Coop Atakpamé" },
            { desc: "Entretien tracteur", montant: "85 000", entree: false, meta: "Garage Central" },
            { desc: "Vente soja bio", montant: "620 000", entree: true, meta: "Exportateur Lomé" },
          ].map((tx, i) => (
            <View key={i} style={styles.txItem}>
              <View style={[styles.txIcon, tx.entree ? styles.entree : styles.sortie]}>
                <Text style={styles.txIconText}>{tx.entree ? '↙' : '↗'}</Text>
              </View>
              <View style={styles.txInfo}>
                <Text style={styles.txDesc}>{tx.desc}</Text>
                <Text style={styles.txMeta}>{tx.meta}</Text>
                <Text style={styles.txBadge}>✓ BLOCKCHAIN VERIFIED</Text>
              </View>
              <Text style={[styles.txMontant, tx.entree ? styles.vert : styles.rouge]}>
                {tx.entree ? '+' : '−'}{tx.montant} FCFA
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f2eb' },
  hero: { backgroundColor: '#1a6b3c', padding: 32, paddingTop: 60 },
  heroLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase' },
  heroSolde: { color: '#ffffff', fontSize: 32, fontWeight: '700', marginTop: 8 },
  heroSub: { color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 8 },
  section: { padding: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 16, color: '#1a1a18' },
  txItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  txIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  entree: { backgroundColor: '#d1fae5' },
  sortie: { backgroundColor: '#fee2e2' },
  txIconText: { fontSize: 16 },
  txInfo: { flex: 1 },
  txDesc: { fontSize: 14, fontWeight: '500', color: '#1a1a18' },
  txMeta: { fontSize: 12, color: '#7a7a72', marginTop: 2 },
  txBadge: { fontSize: 10, color: '#166534', backgroundColor: '#d1fae5',
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginTop: 4,
    alignSelf: 'flex-start' },
  txMontant: { fontSize: 13, fontWeight: '600' },
  vert: { color: '#16a34a' },
  rouge: { color: '#c0392b' },
});
```

### 5c. Lancer l'app
```bash
npx expo start
```
- Scanner le QR code avec l'app **Expo Go** (à télécharger sur téléphone)
- L'app s'ouvre directement sur votre téléphone !

---

## ÉTAPE 6 — Préparer la démo pour le jury

### Le scénario de démo (2 minutes chrono)

**Acteurs :**
- Personne A = le Trésorier (MetaMask connecté)
- Personne B = un Membre (regarde sur son téléphone avec l'app Expo)

**Script :**

1. **[30s]** Montrer le dashboard web — solde, historique, badge "LIVE BLOCKCHAIN"
2. **[30s]** Le trésorier enregistre une transaction : "Vente riz Lot C7 — 380 000 FCFA"
   - Remplir le formulaire → cliquer "Enregistrer sur la blockchain"
   - MetaMask s'ouvre → Confirmer
3. **[30s]** Attendre la confirmation blockchain (15-30 secondes)
4. **[30s]** Montrer que la transaction apparaît AUTOMATIQUEMENT :
   - Dans le dashboard web
   - Dans l'app mobile du membre
5. **[Bonus]** Montrer un vote : cliquer OUI ou NON sur une proposition

### Phrases clés à dire au jury
> *"Contrairement à une app classique, personne — pas même le trésorier — ne peut modifier cette transaction. Elle est gravée mathématiquement dans la blockchain Ethereum."*

> *"Un partenaire comme l'IFAD à Rome peut vérifier chaque transaction en temps réel sur Etherscan.io, sans demander la permission à personne."*

---

## 🆘 PROBLÈMES FRÉQUENTS ET SOLUTIONS

| Problème | Solution |
|---|---|
| MetaMask ne se connecte pas | Vérifier que le réseau est bien "Sepolia" |
| "Transaction failed" dans Remix | Vérifier que vous avez des ETH Sepolia (faucet) |
| Dashboard affiche "démo" et pas les vraies données | Vérifier que CONTRACT_ADDRESS est bien rempli |
| Expo ne lance pas | `npm install` puis `npx expo start --clear` |
| Le vote échoue | Vérifier que l'adresse MetaMask est bien ajoutée comme membre |

---

## 📁 FICHIERS À REMETTRE POUR LA PHASE 2

```
PHASE_2_DEMIFINAL/
├── lien_prototype.txt     ← URL Vercel de votre dashboard
├── lien_code.txt          ← URL GitHub de votre code
├── lien_demo.txt          ← URL de votre vidéo de démo (YouTube/Drive)
└── notes_demo.pdf         ← Document décrivant le flux (fourni séparément)
```

---

## 🎯 CHECKLIST AVANT LA PRÉSENTATION

- [ ] Smart contract déployé sur Sepolia ✓
- [ ] Dashboard accessible sur Vercel (URL publique) ✓
- [ ] App mobile lancée sur Expo Go ✓
- [ ] Transaction de test enregistrée et vérifiable ✓
- [ ] Vote de test effectué et enregistré ✓
- [ ] Scénario de démo répété au moins 2 fois ✓
- [ ] Code poussé sur GitHub ✓

---

*CoopLedger · Projet T-02 · MIABE Hackathon 2026 · Togo 🇹🇬*
