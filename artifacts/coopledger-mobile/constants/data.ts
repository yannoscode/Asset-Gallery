export interface Transaction {
  id: string;
  description: string;
  montant: number;
  estDepense: boolean;
  categorie: string;
  partenaire: string;
  date: string;
  heure: string;
  txHash: string;
  blockNumber: number;
}

export interface VoteProposal {
  id: string;
  titre: string;
  description: string;
  montant: number;
  participation: number;
  joursRestants: number;
  imageKey: "rice" | "tractor" | "fertilizer";
  isNew: boolean;
  votesOui: number;
  votesNon: number;
}

export interface Member {
  id: string;
  nom: string;
  adresseWallet: string;
  telephone: string;
  role: "Trésorière" | "Membre";
  dateAdhesion: string;
}

export const TRANSACTIONS: Transaction[] = [
  {
    id: "1",
    description: "Vente maïs Lot A12",
    montant: 450000,
    estDepense: false,
    categorie: "Vente",
    partenaire: "Coopérative Atakpamé",
    date: "12 Oct 2023",
    heure: "14:20",
    txHash: "0x4f92a1b7c3d8e6f2a9b0c5d4e7f8a1b2c3d4e5f6",
    blockNumber: 4821345,
  },
  {
    id: "2",
    description: "Entretien tracteur John Deere",
    montant: 85000,
    estDepense: true,
    categorie: "Maintenance",
    partenaire: "Garage Central",
    date: "10 Oct 2023",
    heure: "09:15",
    txHash: "0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b",
    blockNumber: 4819201,
  },
  {
    id: "3",
    description: "Vente soja biologique",
    montant: 620000,
    estDepense: false,
    categorie: "Vente",
    partenaire: "Exportateur Lomé",
    date: "08 Oct 2023",
    heure: "16:45",
    txHash: "0x9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e",
    blockNumber: 4817089,
  },
  {
    id: "4",
    description: "Achat engrais NPK (5 sacs)",
    montant: 125000,
    estDepense: true,
    categorie: "Intrants",
    partenaire: "Magasin Fertilisants",
    date: "05 Oct 2023",
    heure: "11:30",
    txHash: "0x3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d",
    blockNumber: 4814567,
  },
  {
    id: "5",
    description: "Vente riz Lot C7",
    montant: 380000,
    estDepense: false,
    categorie: "Vente",
    partenaire: "Coop Tabligbo",
    date: "03 Oct 2023",
    heure: "08:50",
    txHash: "0x7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f",
    blockNumber: 4812340,
  },
  {
    id: "6",
    description: "Transport récoltes",
    montant: 45000,
    estDepense: true,
    categorie: "Logistique",
    partenaire: "Transport Abalo",
    date: "01 Oct 2023",
    heure: "07:30",
    txHash: "0x5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a",
    blockNumber: 4810123,
  },
  {
    id: "7",
    description: "Vente maïs Lot B8",
    montant: 310000,
    estDepense: false,
    categorie: "Vente",
    partenaire: "Marché Kpalimé",
    date: "28 Sep 2023",
    heure: "13:00",
    txHash: "0x2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e",
    blockNumber: 4807892,
  },
  {
    id: "8",
    description: "Semences riz saison B",
    montant: 180000,
    estDepense: true,
    categorie: "Semences",
    partenaire: "ITRA Togo",
    date: "25 Sep 2023",
    heure: "10:10",
    txHash: "0x8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c",
    blockNumber: 4805456,
  },
];

export const VOTE_PROPOSALS: VoteProposal[] = [
  {
    id: "v1",
    titre: "Achat Étuveuse Riz",
    description: "Modernisation du matériel de transformation pour améliorer la qualité du riz local et augmenter les marges des producteurs.",
    montant: 450000,
    participation: 78,
    joursRestants: 3,
    imageKey: "rice",
    isNew: false,
    votesOui: 18,
    votesNon: 4,
  },
  {
    id: "v2",
    titre: "Réparation Tracteur John Deere",
    description: "Maintenance préventive et remplacement des filtres hydrauliques pour assurer le bon déroulement de la saison de labour.",
    montant: 125000,
    participation: 42,
    joursRestants: 5,
    imageKey: "tractor",
    isNew: false,
    votesOui: 9,
    votesNon: 3,
  },
  {
    id: "v3",
    titre: "Subvention Engrais NPK",
    description: "Achat groupé d'engrais NPK 15-15-15 pour la prochaine campagne. La subvention couvrira 20% du prix d'achat pour les membres.",
    montant: 800000,
    participation: 12,
    joursRestants: 7,
    imageKey: "fertilizer",
    isNew: true,
    votesOui: 2,
    votesNon: 1,
  },
];

export const MEMBERS: Member[] = [
  {
    id: "m1",
    nom: "Akossiwa Mensah",
    adresseWallet: "0x00b047673aCE660971cbc6A0EA75B75934d62F54",
    telephone: "+228 90 12 34 56",
    role: "Trésorière",
    dateAdhesion: "Jan 2021",
  },
  {
    id: "m2",
    nom: "Afi Dossou",
    adresseWallet: "0x7A3B...12C4",
    telephone: "+228 91 23 45 67",
    role: "Membre",
    dateAdhesion: "Mar 2021",
  },
  {
    id: "m3",
    nom: "Koami Agbéko",
    adresseWallet: "0x2C8D...4F91",
    telephone: "+228 92 34 56 78",
    role: "Membre",
    dateAdhesion: "Jun 2021",
  },
  {
    id: "m4",
    nom: "Yawa Kpéglo",
    adresseWallet: "0x9E1F...7A30",
    telephone: "+228 93 45 67 89",
    role: "Membre",
    dateAdhesion: "Aug 2021",
  },
  {
    id: "m5",
    nom: "Komi Amévor",
    adresseWallet: "0x5D6C...8B22",
    telephone: "+228 94 56 78 90",
    role: "Membre",
    dateAdhesion: "Nov 2021",
  },
  {
    id: "m6",
    nom: "Mawuli Tessio",
    adresseWallet: "0x1A4E...3C88",
    telephone: "+228 95 67 89 01",
    role: "Membre",
    dateAdhesion: "Feb 2022",
  },
];

export const COOP_STATS = {
  solde: 7000000,
  totalEntrees: 8570000,
  totalDepenses: 1570000,
  operationsMois: 42,
  quorumMoyen: 68,
  votesActifs: 3,
  budgetAlloue: 1375000,
  contractAddress: "0x00b047673aCE660971cbc6A0EA75B75934d62F54",
  network: "Sepolia Testnet",
  membresActifs: 6,
};
