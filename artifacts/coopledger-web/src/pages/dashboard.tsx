import { motion } from "framer-motion";
import { Activity, ArrowDownRight, ArrowUpRight, ShieldCheck, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { useEffect, useState } from "react";

const EXPENSE_DATA = [
  { name: "Semences", value: 70, color: "hsl(var(--chart-1))" },
  { name: "Logistique", value: 25, color: "hsl(var(--chart-2))" },
  { name: "Autres", value: 5, color: "hsl(var(--chart-5))" },
];

const RECENT_ACTIVITY = [
  { id: 1, title: "Vente maïs Lot A12", amount: "+450,000 FCFA", type: "income", date: "Il y a 2 heures", hash: "0x8F...3A9" },
  { id: 2, title: "Entretien tracteur John Deere", amount: "-85,000 FCFA", type: "expense", date: "Hier", hash: "0x1A...9C2" },
  { id: 3, title: "Vote: Achat Étuveuse", amount: "Nouveau vote", type: "vote", date: "Il y a 2 jours", hash: "0x9B...4D1" },
];

export default function Dashboard() {
  const [timeLeft, setTimeLeft] = useState(3 * 24 * 60 * 60); // 3 days in seconds

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${d}j ${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard Principal</h1>
          <p className="text-muted-foreground">Vue d'ensemble de la coopérative</p>
        </div>
        <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full border border-primary/20">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="font-semibold text-sm tracking-wide">LIVE BLOCKCHAIN</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Balance Card */}
        <Card className="md:col-span-2 bg-card border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">Solde Coopératif Actuel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold text-foreground tracking-tight">7,000,000</span>
              <span className="text-2xl text-muted-foreground font-medium">FCFA</span>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>Verifié par contrat intelligent (0x00b047673aCE660971cbc6A0EA75B75934d62F54)</span>
            </div>
          </CardContent>
        </Card>

        {/* Active Vote Widget */}
        <Card className="bg-accent/10 border-accent/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-accent-foreground text-sm font-bold flex items-center gap-2">
              <VoteIcon className="w-4 h-4" /> Vote en Cours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold text-lg text-foreground mb-1">Achat Étuveuse Riz</p>
            <div className="flex items-center gap-2 text-accent-foreground mb-3 font-mono bg-accent/20 px-2 py-1 rounded-md text-sm">
              <Clock className="w-4 h-4" />
              <span>{formatTime(timeLeft)}</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-accent h-2 rounded-full" style={{ width: "78%" }} />
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-right">78% Quorum</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stock & Market */}
        <Card className="lg:col-span-1 border-border shadow-sm">
          <CardHeader>
            <CardTitle>Stocks & Prix du Marché</CardTitle>
            <CardDescription>Mis à jour quotidiennement</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-border">
              <div>
                <p className="font-semibold">Riz Long Grain</p>
                <p className="text-xs text-muted-foreground">Stock: 4.2 Tonnes</p>
              </div>
              <div className="text-right">
                <p className="font-medium">350 XOF/kg</p>
                <p className="text-xs text-primary flex items-center justify-end"><ArrowUpRight className="w-3 h-3" /> 2%</p>
              </div>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-border">
              <div>
                <p className="font-semibold">Maïs</p>
                <p className="text-xs text-muted-foreground">Stock: 12.5 Tonnes</p>
              </div>
              <div className="text-right">
                <p className="font-medium">210 XOF/kg</p>
                <p className="text-xs text-muted-foreground flex items-center justify-end">— 0%</p>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold">Soja</p>
                <p className="text-xs text-muted-foreground">Stock: 8.1 Tonnes</p>
              </div>
              <div className="text-right">
                <p className="font-medium">420 XOF/kg</p>
                <p className="text-xs text-destructive flex items-center justify-end"><ArrowDownRight className="w-3 h-3" /> 1.5%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Expenses Chart */}
        <Card className="lg:col-span-1 border-border shadow-sm">
          <CardHeader>
            <CardTitle>Répartition des Dépenses</CardTitle>
            <CardDescription>Mois en cours</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] flex flex-col justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={EXPENSE_DATA}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {EXPENSE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "0.5rem" }}
                  itemStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card className="lg:col-span-1 border-border shadow-sm">
          <CardHeader>
            <CardTitle>Activité Récente</CardTitle>
            <CardDescription>Dernières opérations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {RECENT_ACTIVITY.map((item) => (
              <div key={item.id} className="flex gap-3">
                <div className={`mt-0.5 p-2 rounded-full shrink-0 ${
                  item.type === 'income' ? 'bg-primary/10 text-primary' : 
                  item.type === 'expense' ? 'bg-destructive/10 text-destructive' : 
                  'bg-accent/10 text-accent'
                }`}>
                  {item.type === 'income' ? <ArrowUpRight className="w-4 h-4" /> : 
                   item.type === 'expense' ? <ArrowDownRight className="w-4 h-4" /> : 
                   <Activity className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{item.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">{item.date}</span>
                    <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 font-mono font-normal">
                      {item.hash}
                    </Badge>
                  </div>
                </div>
                <div className={`text-sm font-semibold whitespace-nowrap ${
                  item.type === 'income' ? 'text-primary' : 
                  item.type === 'expense' ? 'text-destructive' : 'text-foreground'
                }`}>
                  {item.amount}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}

function VoteIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 12 2 2 4-4" />
      <path d="M5 18v3h14v-3" />
      <path d="M14 6.5 9.5 2 4 7.5a2.12 2.12 0 0 0 0 3l3.5 3.5a2.12 2.12 0 0 0 3 0L14 6.5Z" />
    </svg>
  );
}