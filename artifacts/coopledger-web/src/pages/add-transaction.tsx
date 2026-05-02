import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";

type Step = "form" | "confirm" | "submitting" | "success";

export default function AddTransaction() {
  const [step, setStep] = useState<Step>("form");
  const [formData, setFormData] = useState({
    type: "income",
    amount: "",
    category: "",
    description: "",
    justification: ""
  });

  const handleNext = () => {
    if (step === "form") setStep("confirm");
    else if (step === "confirm") {
      setStep("submitting");
      setTimeout(() => {
        setStep("success");
      }, 2500);
    }
  };

  const isFormValid = formData.amount && formData.category && formData.description;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-foreground">Nouvelle Transaction</h1>
        <p className="text-muted-foreground">Enregistrement immuable sur le réseau blockchain</p>
      </div>

      <AnimatePresence mode="wait">
        {step === "form" && (
          <motion.div
            key="form"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <Card className="border-border shadow-sm">
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-3">
                  <Label>Type de Transaction</Label>
                  <RadioGroup 
                    defaultValue="income" 
                    value={formData.type}
                    onValueChange={(val) => setFormData({...formData, type: val})}
                    className="flex gap-4"
                  >
                    <div className="flex items-center space-x-2 border border-border p-3 rounded-md flex-1 cursor-pointer hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value="income" id="income" />
                      <Label htmlFor="income" className="font-semibold text-primary cursor-pointer w-full">Entrée (+)</Label>
                    </div>
                    <div className="flex items-center space-x-2 border border-border p-3 rounded-md flex-1 cursor-pointer hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value="expense" id="expense" />
                      <Label htmlFor="expense" className="font-semibold text-destructive cursor-pointer w-full">Dépense (−)</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Montant (FCFA) *</Label>
                    <Input 
                      id="amount" 
                      type="number" 
                      placeholder="0" 
                      value={formData.amount}
                      onChange={(e) => setFormData({...formData, amount: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Catégorie *</Label>
                    <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Sélectionner..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Vente">Vente Récoltes</SelectItem>
                        <SelectItem value="Achat">Achat Intrants</SelectItem>
                        <SelectItem value="Maintenance">Maintenance</SelectItem>
                        <SelectItem value="Logistique">Logistique / Transport</SelectItem>
                        <SelectItem value="Autre">Autre</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Input 
                    id="description" 
                    placeholder="Ex: Vente de 5 tonnes de maïs" 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="justification">Justification / Notes (Optionnel)</Label>
                  <Textarea 
                    id="justification" 
                    placeholder="Détails supplémentaires pour les auditeurs..." 
                    className="resize-none"
                    value={formData.justification}
                    onChange={(e) => setFormData({...formData, justification: e.target.value})}
                  />
                </div>
              </CardContent>
              <CardFooter className="border-t border-border p-4 bg-muted/20 flex justify-end">
                <Button onClick={handleNext} disabled={!isFormValid} className="w-full sm:w-auto">
                  Continuer <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        )}

        {step === "confirm" && (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <Card className="border-border shadow-sm border-2 border-primary/20">
              <CardHeader className="bg-primary/5 pb-4 border-b border-primary/10">
                <CardTitle className="flex items-center gap-2 text-primary">
                  <ShieldCheck className="w-5 h-5" />
                  Confirmation Blockchain
                </CardTitle>
                <CardDescription>
                  Veuillez vérifier les détails avant de signer la transaction. Cette action est irréversible.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="p-4 bg-muted rounded-lg flex justify-between items-center">
                  <span className="text-muted-foreground">Montant</span>
                  <span className={`text-2xl font-bold ${formData.type === 'income' ? 'text-primary' : 'text-destructive'}`}>
                    {formData.type === 'income' ? '+' : '−'}
                    {Number(formData.amount).toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-y-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Description</p>
                    <p className="font-medium text-foreground">{formData.description}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Catégorie</p>
                    <p className="font-medium text-foreground">{formData.category}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground">Contrat Cible</p>
                    <p className="font-mono text-xs mt-1 p-2 bg-muted rounded border border-border">0x00b047673aCE660971cbc6A0EA75B75934d62F54 (CoopLedger Main)</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border p-4 bg-muted/20 flex justify-between">
                <Button variant="outline" onClick={() => setStep("form")}>Retour</Button>
                <Button onClick={handleNext} className="gap-2 font-semibold">
                  <ShieldCheck className="w-4 h-4" /> Signer & Envoyer
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        )}

        {step === "submitting" && (
          <motion.div
            key="submitting"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center space-y-4"
          >
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-4 border-primary/20 animate-ping absolute inset-0"></div>
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center relative z-10">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">Écriture sur la Blockchain...</h3>
              <p className="text-muted-foreground mt-2">En attente de confirmation du réseau</p>
            </div>
          </motion.div>
        )}

        {step === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="border-primary/20 bg-primary/5 text-center py-10 shadow-sm">
              <CardContent className="space-y-6 flex flex-col items-center">
                <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/30">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Transaction Vérifiée</h3>
                  <p className="text-muted-foreground">La transaction a été enregistrée avec succès dans le grand livre coopératif.</p>
                </div>
                <div className="bg-background border border-border px-4 py-3 rounded-lg flex flex-col gap-1 items-center w-full max-w-sm">
                  <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Hash de Transaction</span>
                  <span className="font-mono text-sm text-primary">0x9f4a8b2c...7d1e3f5a</span>
                </div>
                <div className="flex gap-4 pt-4">
                  <Button variant="outline" onClick={() => { setStep("form"); setFormData({type: "income", amount: "", category: "", description: "", justification: ""})}}>
                    Nouvelle Saisie
                  </Button>
                  <Link href="/ledger">
                    <Button>Voir le Registre</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}