import { motion } from "framer-motion";
import { ShieldCheck, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const TRANSACTIONS = [
  { id: 1, desc: "Vente maïs Lot A12", amount: 450000, type: "income", partner: "Coopérative Atakpamé", date: "12 Oct 2023", hash: "0x8F...3A9", cat: "Vente" },
  { id: 2, desc: "Entretien tracteur John Deere", amount: -85000, type: "expense", partner: "Garage Central", date: "10 Oct 2023", hash: "0x1A...9C2", cat: "Maintenance" },
  { id: 3, desc: "Vente soja biologique", amount: 620000, type: "income", partner: "Exportateur Lomé", date: "08 Oct 2023", hash: "0x7C...E4B", cat: "Vente" },
  { id: 4, desc: "Achat engrais NPK (5 sacs)", amount: -125000, type: "expense", partner: "Magasin Fertilisants", date: "05 Oct 2023", hash: "0x2D...F11", cat: "Achat" },
  { id: 5, desc: "Vente riz Lot C7", amount: 380000, type: "income", partner: "Coop Tabligbo", date: "03 Oct 2023", hash: "0x5E...8A0", cat: "Vente" },
  { id: 6, desc: "Transport récoltes", amount: -45000, type: "expense", partner: "Transport Abalo", date: "01 Oct 2023", hash: "0x9B...4D1", cat: "Logistique" },
];

export default function Ledger() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-foreground">Registre des Transactions</h1>
        <p className="text-muted-foreground">Historique immuable sur la blockchain Ethereum</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-card p-6 rounded-lg border border-border shadow-sm flex flex-col justify-center">
          <p className="text-sm font-medium text-muted-foreground mb-1">Solde Total</p>
          <p className="text-3xl font-bold text-foreground">7,000,000 <span className="text-lg text-muted-foreground font-normal">FCFA</span></p>
        </div>
        <div className="bg-card p-6 rounded-lg border border-border shadow-sm flex flex-col justify-center">
          <p className="text-sm font-medium text-muted-foreground mb-1">Opérations du mois</p>
          <p className="text-3xl font-bold text-foreground">24 <span className="text-lg text-muted-foreground font-normal">transactions</span></p>
        </div>
      </div>

      <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-4 items-center justify-between bg-muted/30">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input placeholder="Rechercher une transaction..." className="pl-9 bg-background" />
          </div>
          <Button variant="outline" className="w-full sm:w-auto gap-2">
            <Filter className="w-4 h-4" /> Filtrer
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead>Partenaire</TableHead>
                <TableHead className="text-right">Montant (FCFA)</TableHead>
                <TableHead className="text-center">Vérification</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {TRANSACTIONS.map((tx) => (
                <TableRow key={tx.id} className="hover:bg-muted/30">
                  <TableCell className="whitespace-nowrap text-muted-foreground">{tx.date}</TableCell>
                  <TableCell className="font-medium text-foreground">{tx.desc}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-secondary/50 text-secondary-foreground font-normal">
                      {tx.cat}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{tx.partner}</TableCell>
                  <TableCell className={`text-right font-semibold whitespace-nowrap ${tx.type === 'income' ? 'text-primary' : 'text-destructive'}`}>
                    {tx.type === 'income' ? '+' : '−'}
                    {Math.abs(tx.amount).toLocaleString('fr-FR')}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="inline-flex items-center justify-center gap-1.5 bg-primary/5 text-primary border border-primary/20 px-2.5 py-1 rounded-md">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span className="font-mono text-xs">{tx.hash}</span>
                    </div>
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