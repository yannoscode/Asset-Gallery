export const CONTRACT_ADDRESS = "0x00b047673aCE660971cbc6A0EA75B75934d62F54";
export const SEPOLIA_CHAIN_ID = 11155111n;
export const SEPOLIA_CHAIN_HEX = "0xaa36a7";

export const CONTRACT_ABI = [
  // Roles
  "function MEMBER_ROLE() view returns (bytes32)",
  "function TREASURER_ROLE() view returns (bytes32)",
  "function AUDITOR_ROLE() view returns (bytes32)",
  "function DEFAULT_ADMIN_ROLE() view returns (bytes32)",
  "function hasRole(bytes32 role, address account) view returns (bool)",
  "function gererRole(bytes32 role, address compte, bool statut)",

  // State
  "function nombrePropositions() view returns (uint256)",
  "function quorum() view returns (uint256)",
  "function seuilVoteAutomatique() view returns (uint256)",
  "function paused() view returns (bool)",
  "function fondsDisponiblesAuRetrait(address) view returns (uint256)",

  // Propositions mapping getter (excludes nested mapping aVote)
  "function propositions(uint256 id) view returns (address beneficiaire, uint256 montant, string description, uint256 dateFinVote, bool executee, uint256 votesPour, uint256 votesContre, uint256 sel)",

  // Actions
  "function proposerDepense(address payable beneficiaire, uint256 montant, string description, uint256 delaiJours)",
  "function voter(uint256 id, bool pour)",
  "function validerEtLibererFonds(uint256 id)",
  "function retirerFonds()",
  "function basculerPause()",

  // Events
  "event NouvelleProposition(uint256 indexed id, address indexed proposant, uint256 montant, uint256 deadline)",
  "event VoteRecu(uint256 indexed id, address indexed votant, bool pour, uint256 totalPour, uint256 totalContre)",
  "event DepenseApprouvee(uint256 indexed id, uint256 montant)",
  "event RetraitEffectue(address indexed beneficiaire, uint256 montant)",
  "event RoleMisAJour(bytes32 indexed role, address indexed compte, bool statut)",

  "receive() external payable",
];

export interface OnChainProposal {
  id: number;
  beneficiaire: string;
  montant: bigint;
  description: string;
  dateFinVote: bigint;
  executee: boolean;
  votesPour: bigint;
  votesContre: bigint;
  sel: bigint;
}

export interface BlockchainStats {
  nombrePropositions: number;
  quorum: number;
  seuil: number;
  ethBalance: string;
}
