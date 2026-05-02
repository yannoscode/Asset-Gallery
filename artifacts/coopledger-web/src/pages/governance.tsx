import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, Coins } from "lucide-react";

// In a real app, these would come from an import or API, but since we are restricted to absolute paths for images when generating them,
// we will reference the generated paths in public/images
const PROPOSALS = [
  {
    id: 1,
    title: "Subvention Engrais NPK",
    amount: "800,000 FCFA",
    desc: "Achat groupé 15-15-15",
    participation: 12,
    daysLeft: 7,
    image: "/images/fertilizer.png",
    isNew: true,
  },
  {
    id: 2,
    title: "Achat Étuveuse Riz",
    amount: "450,000 FCFA",
    desc: "Modernisation du matériel",
    participation: 78,
    daysLeft: 3,
    image: "/images/rice-processing.png",
    isNew: false,
  },
  {
    id: 3,
    title: "Réparation Tracteur John Deere",
    amount: "125,000 FCFA",
    desc: "Maintenance préventive",
    participation: 42,
    daysLeft: 5,
    image: "/images/tractor.png",
    isNew: false,
  }
];

export default function Governance() {
  const [timers, setTimers] = useState<{ [key: number]: number }>({});

  useEffect(() => {
    const initialTimers: { [key: number]: number } = {};
    PROPOSALS.forEach(p => {
      initialTimers[p.id] = p.daysLeft * 24 * 60 * 60;
    });
    setTimers(initialTimers);

    const interval = setInterval(() => {
      setTimers(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(k => {
          if (next[parseInt(k)] > 0) next[parseInt(k)] -= 1;
        });
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    if (seconds === undefined) return "0j 00h 00m";
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${d}j ${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-bold text-foreground">Gouvernance Participative</h1>
        <p className="text-muted-foreground">Votes sécurisés par contrat intelligent</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-primary text-primary-foreground p-5 rounded-lg shadow-sm flex items-center gap-4">
          <div className="bg-white/20 p-3 rounded-full">
            <Users size={24} />
          </div>
          <div>
            <p className="text-primary-foreground/80 text-sm font-medium">Quorum Moyen</p>
            <p className="text-2xl font-bold">68%</p>
          </div>
        </div>
        <div className="bg-card border border-border p-5 rounded-lg shadow-sm flex items-center gap-4">
          <div className="bg-accent/20 text-accent p-3 rounded-full">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-muted-foreground text-sm font-medium">Votes Actifs</p>
            <p className="text-2xl font-bold text-foreground">3</p>
          </div>
        </div>
        <div className="bg-card border border-border p-5 rounded-lg shadow-sm flex items-center gap-4">
          <div className="bg-muted p-3 rounded-full">
            <Coins size={24} className="text-muted-foreground" />
          </div>
          <div>
            <p className="text-muted-foreground text-sm font-medium">Budget Alloué</p>
            <p className="text-xl font-bold text-foreground">1,375,000 <span className="text-sm font-normal">FCFA</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {PROPOSALS.map((proposal) => (
          <Card key={proposal.id} className="overflow-hidden border-border flex flex-col hover:shadow-md transition-shadow">
            <div className="relative h-48 w-full bg-muted">
              {proposal.isNew && (
                <Badge className="absolute top-3 left-3 z-10 bg-accent hover:bg-accent text-accent-foreground border-none">
                  Nouveau
                </Badge>
              )}
              <div className="absolute top-3 right-3 z-10 bg-background/90 backdrop-blur-sm text-foreground px-2.5 py-1 rounded-md text-xs font-mono font-medium flex items-center gap-1.5 shadow-sm border border-border/50">
                <Clock size={12} className="text-primary" />
                {formatTime(timers[proposal.id])}
              </div>
              <img 
                src={proposal.image} 
                alt={proposal.title} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback if image not generated yet
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 400 300"><rect fill="%23e2e8f0" width="400" height="300"/><text fill="%2364748b" font-family="sans-serif" font-size="20" dy="10" x="50%" y="50%" text-anchor="middle">Image Agricole</text></svg>';
                }}
              />
            </div>
            <CardHeader className="pb-2 flex-none">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="font-bold text-lg leading-tight line-clamp-2">{proposal.title}</h3>
                  <p className="text-muted-foreground text-sm mt-1">{proposal.desc}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <div className="bg-muted/50 p-3 rounded-md">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Budget demandé</p>
                <p className="font-bold text-lg text-foreground">{proposal.amount}</p>
              </div>
              
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Participation</span>
                  <span className="font-medium text-foreground">{proposal.participation}%</span>
                </div>
                <Progress value={proposal.participation} className="h-2 bg-secondary" indicatorClassName={proposal.participation > 50 ? "bg-primary" : "bg-accent"} />
              </div>
            </CardContent>
            <CardFooter className="pt-0 flex-none border-t border-border mt-4 p-4">
              <Button className="w-full font-semibold group hover-elevate">
                Voter maintenant
                <ShieldCheck className="ml-2 w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}