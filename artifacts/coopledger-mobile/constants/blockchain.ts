export const CONTRACT_ADDRESS = "0x00b047673aCE660971cbc6A0EA75B75934d62F54";
export const CONTRACT_SHORT = "0x00b0 . . . 62F54";
export const NETWORK = "Sepolia Testnet";
export const PROTOCOL_VERSION = "v2.4";
export const SEPOLIA_CHAIN_ID = 11155111n;
export const SEPOLIA_CHAIN_HEX = "0xaa36a7";

export const CONTRACT_ABI = [
  "function MEMBER_ROLE() view returns (bytes32)",
  "function TREASURER_ROLE() view returns (bytes32)",
  "function hasRole(bytes32 role, address account) view returns (bool)",
  "function nombrePropositions() view returns (uint256)",
  "function quorum() view returns (uint256)",
  "function propositions(uint256 id) view returns (address beneficiaire, uint256 montant, string description, uint256 dateFinVote, bool executee, uint256 votesPour, uint256 votesContre, uint256 sel)",
  "function fondsDisponiblesAuRetrait(address) view returns (uint256)",
  "function proposerDepense(address payable beneficiaire, uint256 montant, string description, uint256 delaiJours)",
  "function voter(uint256 id, bool pour)",
  "function validerEtLibererFonds(uint256 id)",
  "function retirerFonds()",
  "event NouvelleProposition(uint256 indexed id, address indexed proposant, uint256 montant, uint256 deadline)",
  "event VoteRecu(uint256 indexed id, address indexed votant, bool pour, uint256 totalPour, uint256 totalContre)",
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
}
