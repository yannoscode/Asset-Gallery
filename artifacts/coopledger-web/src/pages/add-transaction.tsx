import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, ArrowRight, Loader2, CheckCircle2, Wallet, ExternalLink, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import { useBlockchainContext } from "@/hooks/BlockchainContext";
import { CONTRACT_ADDRESS } from "@/lib/contract";

type Step = "form" | "confirm" | "submitting" | "success" | "error";

export default function AddTransaction() {
  const bc = useBlockchainContext();
  const [step, setStep] = useState<Step>("form");
  const [txHash, setTxHash] = useState("");
  const [txError, setTxError] = useState("");
  const [formData, setFormData] = useState({
    beneficiaire: "",
    montant: "",
    description: "",
    categorie: "",
    delaiJours: "7",
    justification: "",
  });

  const isFormValid =
    formData.beneficiaire.match(/^0x[0-9a-fA-F]{40}$/) &&
    formData.montant &&
    Number(formData.montant) > 0 &&
    formData.description &&
    formData.categorie;

  const handleSubmit = async () => {
    if (bc.status !== "connected") {
      bc.connect();
      return;
    }
    setStep("submitting");
    setTxError("");
    try {
      const desc = `[${formData.categorie}] ${formData.description}${formData.justification ? " — " + formData.justification : ""}`;
      const hash = await bc.proposerDepense(
        formData.beneficiaire,
        Number(formData.montant),
        desc,
        Number(formData.delaiJours)
      );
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
    setFormData({ beneficiaire: "", montant: "", description: "", categorie: "", delaiJours: "7", justification: "" });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-foreground">Proposer une Dépense</h1>
        <p className="text-muted-foreground">Soumettez une proposition au vote de la coopérative via le contrat intelligent</p>
      </div>

      {bc.status !== "connected" && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center gap-3">
          <AlertTriangle className="text-amber-500 shrink-0" size={20} />
          <div className="flex-1">
            <p className="font-medium text-amber-800">MetaMask requis pour soumettre</p>
            <p className="text-sm text-amber-700">Vous pouvez remplir le formulaire, puis connecter pour signer la transaction.</p>
          </div>
          <Button size="sm" onClick={bc.connect} disabled={bc.status === "connecting"} className="shrink-0">
            {bc.status === "connecting"
              ? <Loader2 className="w-4 h-4 animate-spin" />
              : <><Wallet className="w-4 h-4 mr-2" />Connecter</>
            }
          </Button>
        </div>
      )}

      {bc.status === "connected" && bc.data && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-2.5 flex items-center gap-2 text-sm">
          <ShieldCheck size={16} className="text-primary" />
          <span className="font-mono text-muted-foreground">{bc.data.userAddress.slice(0, 8)}...{bc.data.userAddress.slice(-6)}</span>
          <span className="text-muted-foreground">·</span>
          <span className={bc.data.isMembre ? "text-primary font-medium" : "text-amber-600 font-medium"}>
            {bc.data.isMembre ? "Membre ✓" : "Non-membre"}
          </span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === "form" && (
          <motion.div key="form" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <Card className="border-border shadow-sm">
              <CardContent className="pt-6 space-y-5">

                <div className="space-y-2">
                  <Label htmlFor="beneficiaire">Adresse Bénéficiaire (Ethereum) *</Label>
                  <Input
                    id="beneficiaire"
                    placeholder="0x742d35Cc..."
                    value={formData.beneficiaire}
                    onChange={(e) => setFormData({ ...formData, beneficiaire: e.target.value })}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">Adresse du wallet qui recevra les fonds si approuvé</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="montant">Montant (FCFA) *</Label>
                    <Input
                      id="montant"
                      type="number"
                      placeholder="0"
                      value={formData.montant}
                      onChange={(e) => setFormData({ ...formData, montant: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="categorie">Catégorie *</Label>
                    <Select value={formData.categorie} onValueChange={(val) => setFormData({ ...formData, categorie: val })}>
                      <SelectTrigger id="categorie">
                        <SelectValue placeholder="Sélectionner..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Semences">Semences & Intrants</SelectItem>
                        <SelectItem value="Equipement">Équipement Agricole</SelectItem>
                        <SelectItem value="Maintenance">Maintenance</SelectItem>
                        <SelectItem value="Logistique">Logistique / Transport</SelectItem>
                        <SelectItem value="Formation">Formation des membres</SelectItem>
                        <SelectItem value="Autre">Autre</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Input
                    id="description"
                    placeholder="Ex: Achat 5 tonnes d'engrais NPK pour la saison"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="delai">Délai de vote (jours)</Label>
                    <Select value={formData.delaiJours} onValueChange={(val) => setFormData({ ...formData, delaiJours: val })}>
                      <SelectTrigger id="delai">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">3 jours</SelectItem>
                        <SelectItem value="7">7 jours</SelectItem>
                        <SelectItem value="14">14 jours</SelectItem>
                        <SelectItem value="30">30 jours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="justification">Justification / Notes (Optionnel)</Label>
                  <Textarea
                    id="justification"
                    placeholder="Détails supplémentaires pour les membres votants..."
                    className="resize-none"
                    value={formData.justification}
                    onChange={(e) => setFormData({ ...formData, justification: e.target.value })}
                  />
                </div>
              </CardContent>
              <CardFooter className="border-t border-border p-4 bg-muted/20 flex justify-end">
                <Button onClick={() => setStep("confirm")} disabled={!isFormValid} className="w-full sm:w-auto">
                  Continuer <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        )}

        {step === "confirm" && (
          <motion.div key="confirm" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <Card className="border-border shadow-sm border-2 border-primary/20">
              <CardHeader className="bg-primary/5 pb-4 border-b border-primary/10">
                <CardTitle className="flex items-center gap-2 text-primary">
                  <ShieldCheck className="w-5 h-5" />
                  Confirmation Blockchain
                </CardTitle>
                <CardDescription>
                  MetaMask va s'ouvrir pour signer. Cette transaction sera immuable sur Sepolia.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="p-4 bg-muted rounded-lg flex justify-between items-center">
                  <span className="text-muted-foreground">Montant</span>
                  <span className="text-2xl font-bold text-foreground">
                    {Number(formData.montant).toLocaleString("fr-FR")} FCFA
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-y-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Description</p>
                    <p className="font-medium text-foreground">[{formData.categorie}] {formData.description}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Délai vote</p>
                    <p className="font-medium text-foreground">{formData.delaiJours} jours</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground">Bénéficiaire</p>
                    <p className="font-mono text-xs mt-1 p-2 bg-muted rounded border border-border break-all">{formData.beneficiaire}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground">Contrat CoopLedger</p>
                    <p className="font-mono text-xs mt-1 p-2 bg-muted rounded border border-border">{CONTRACT_ADDRESS}</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border p-4 bg-muted/20 flex justify-between">
                <Button variant="outline" onClick={() => setStep("form")}>Retour</Button>
                <Button onClick={handleSubmit} className="gap-2 font-semibold" disabled={bc.status === "connecting"}>
                  {bc.status !== "connected"
                    ? <><Wallet className="w-4 h-4" /> Connecter & Signer</>
                    : <><ShieldCheck className="w-4 h-4" /> Signer avec MetaMask</>
                  }
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        )}

        {step === "submitting" && (
          <motion.div key="submitting" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-4 border-primary/20 animate-ping absolute inset-0" />
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center relative z-10">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">En attente de MetaMask…</h3>
              <p className="text-muted-foreground mt-2">Signez la transaction dans MetaMask, puis attendez la confirmation réseau</p>
            </div>
          </motion.div>
        )}

        {step === "success" && (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="border-primary/20 bg-primary/5 text-center py-10 shadow-sm">
              <CardContent className="space-y-6 flex flex-col items-center">
                <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/30">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Proposition Soumise !</h3>
                  <p className="text-muted-foreground">La proposition est en cours de vote sur la blockchain Sepolia.</p>
                </div>
                <div className="bg-background border border-border px-4 py-3 rounded-lg flex flex-col gap-1 items-center w-full max-w-sm">
                  <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Hash de Transaction</span>
                  <span className="font-mono text-xs text-primary break-all">{txHash}</span>
                  <a
                    href={`https://sepolia.etherscan.io/tx/${txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-xs text-primary mt-1 hover:underline"
                  >
                    <ExternalLink size={12} /> Voir sur Etherscan
                  </a>
                </div>
                <div className="flex gap-4 pt-4">
                  <Button variant="outline" onClick={reset}>Nouvelle Proposition</Button>
                  <Link href="/governance">
                    <Button>Voir les Votes</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "error" && (
          <motion.div key="error" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="border-destructive/20 bg-destructive/5 text-center py-10 shadow-sm">
              <CardContent className="space-y-5 flex flex-col items-center">
                <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-10 h-10 text-destructive" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground mb-2">Transaction Échouée</h3>
                  <p className="text-sm text-muted-foreground max-w-sm">{txError}</p>
                </div>
                <Button variant="outline" onClick={() => setStep("confirm")}>Réessayer</Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
