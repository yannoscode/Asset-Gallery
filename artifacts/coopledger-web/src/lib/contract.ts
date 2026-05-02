export const CONTRACT_ADDRESS = "0x00b047673aCE660971cbc6A0EA75B75934d62F54";
export const SEPOLIA_CHAIN_ID = 11155111n;

export const CONTRACT_ABI = [
  "function solde() view returns (uint256)",
  "function nombreTransactions() view returns (uint256)",
  "function nombrePropositions() view returns (uint256)",
  "function nombreMembres() view returns (uint256)",
  "function president() view returns (address)",
  "function tresorier() view returns (address)",
  "function seuilVote() view returns (uint256)",
  "function dernieresTransactions(uint256 n) view returns (tuple(uint256 id, string description, uint256 montant, bool estDepense, string categorie, address auteur, uint256 timestamp, uint256 propositionId)[])",
  "function propositions(uint256 id) view returns (tuple(uint256 id, string description, uint256 montant, address proposeur, uint256 timestampDebut, uint256 timestampFin, uint256 votesOui, uint256 votesNon, bool executee, bool approuvee, bool transactionExecutee))",
  "function estMembre(address) view returns (bool)",
  "function membres(uint256) view returns (address)",
  "function aVote(uint256, address) view returns (bool)",
  "function enregistrerTransaction(string description, uint256 montant, bool estDepense, string categorie, uint256 propositionId) returns (uint256)",
  "function voter(uint256 propositionId, bool choix)",
  "event TransactionEnregistree(uint256 indexed id, string description, uint256 montant, bool estDepense, uint256 timestamp)",
  "event VoteEnregistre(uint256 indexed propositionId, address votant, bool choix)",
  "event PropositionCloturee(uint256 indexed id, bool approuvee, uint256 votesOui, uint256 votesNon)",
];

export interface OnChainTransaction {
  id: bigint;
  description: string;
  montant: bigint;
  estDepense: boolean;
  categorie: string;
  auteur: string;
  timestamp: bigint;
  propositionId: bigint;
}

export interface OnChainProposition {
  id: bigint;
  description: string;
  montant: bigint;
  proposeur: string;
  timestampDebut: bigint;
  timestampFin: bigint;
  votesOui: bigint;
  votesNon: bigint;
  executee: boolean;
  approuvee: boolean;
  transactionExecutee: boolean;
}
