import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Plus, ShieldCheck, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

const INITIAL_MEMBERS = [
  { id: 1, name: "Akossiwa Mensah", role: "Trésorière", phone: "+228 90 12 34 56", wallet: "0x1A...9C2", status: "Actif" },
  { id: 2, name: "Afi Dossou", role: "Membre", phone: "+228 91 23 45 67", wallet: "0x8F...3A9", status: "Actif" },
  { id: 3, name: "Koami Agbéko", role: "Membre", phone: "+228 92 34 56 78", wallet: "0x7C...E4B", status: "Actif" },
  { id: 4, name: "Yawa Kpéglo", role: "Membre", phone: "+228 93 45 67 89", wallet: "0x2D...F11", status: "Inactif" },
  { id: 5, name: "Komi Amévor", role: "Membre", phone: "+228 94 56 78 90", wallet: "0x5E...8A0", status: "Actif" },
  { id: 6, name: "Mawuli Tessio", role: "Membre", phone: "+228 95 67 89 01", wallet: "0x9B...4D1", status: "Actif" },
];

export default function Members() {
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [isAddOpen, setIsAddOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestion des Membres</h1>
          <p className="text-muted-foreground">Registre des sociétaires de la coopérative</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Ajouter un membre
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Nouveau Membre</DialogTitle>
              <DialogDescription>
                Ajoutez un nouveau membre à la coopérative. Son adresse wallet sera enregistrée sur la blockchain.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom complet</Label>
                <Input id="name" placeholder="Ex: Koffi Mensah" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input id="phone" placeholder="+228..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wallet">Adresse Wallet (Ethereum)</Label>
                <Input id="wallet" placeholder="0x..." />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Annuler</Button>
              <Button type="button" onClick={() => {
                // Mock adding
                setIsAddOpen(false);
              }}>Enregistrer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border bg-muted/30 flex items-center gap-2">
          <Users className="w-5 h-5 text-muted-foreground" />
          <span className="font-medium text-foreground">{members.length} Membres Enregistrés</span>
        </div>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>Téléphone</TableHead>
                <TableHead>Wallet</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-medium text-foreground flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    {member.name}
                  </TableCell>
                  <TableCell>
                    {member.role === 'Trésorière' ? (
                      <Badge variant="default" className="bg-accent text-accent-foreground hover:bg-accent border-none">{member.role}</Badge>
                    ) : (
                      <span className="text-muted-foreground">{member.role}</span>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{member.phone}</TableCell>
                  <TableCell>
                    <div className="inline-flex items-center gap-1.5 bg-muted px-2 py-1 rounded text-xs font-mono text-muted-foreground">
                      <ShieldCheck className="w-3 h-3 text-primary" />
                      {member.wallet}
                    </div>
                  </TableCell>
                  <TableCell>
                    {member.status === 'Actif' ? (
                      <span className="inline-flex items-center gap-1 text-sm text-primary font-medium">
                        <UserCheck className="w-4 h-4" /> Actif
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">Inactif</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </motion.div>
  );
}