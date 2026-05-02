import { ethers } from "ethers";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CONTRACT_ABI,
  CONTRACT_ADDRESS,
  OnChainProposition,
  OnChainTransaction,
  SEPOLIA_CHAIN_ID,
} from "@/lib/contract";

export type WalletStatus = "disconnected" | "connecting" | "connected" | "wrong_network";

export interface BlockchainData {
  solde: number;
  nombreTx: number;
  nombreMembres: number;
  nombreVotes: number;
  transactions: OnChainTransaction[];
  propositions: OnChainProposition[];
  userAddress: string;
  isMembre: boolean;
}

export interface BlockchainState {
  status: WalletStatus;
  data: BlockchainData | null;
  loading: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  refresh: () => Promise<void>;
  vote: (propositionId: bigint, choix: boolean) => Promise<void>;
  enregistrerTx: (desc: string, montant: number, estDepense: boolean, categorie: string) => Promise<void>;
}

declare global {
  interface Window {
    ethereum?: any;
  }
}

export function useBlockchain(): BlockchainState {
  const [status, setStatus] = useState<WalletStatus>("disconnected");
  const [data, setData] = useState<BlockchainData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const providerRef = useRef<ethers.BrowserProvider | null>(null);
  const signerRef = useRef<ethers.Signer | null>(null);
  const contratRef = useRef<ethers.Contract | null>(null);

  const fetchData = useCallback(async () => {
    const contrat = contratRef.current;
    const signer = signerRef.current;
    if (!contrat || !signer) return;

    try {
      setLoading(true);
      const userAddress = await signer.getAddress();

      const [solde, nombreTx, nombreProp, nombreMembres, isMembre] = await Promise.all([
        contrat.solde(),
        contrat.nombreTransactions(),
        contrat.nombrePropositions(),
        contrat.nombreMembres(),
        contrat.estMembre(userAddress),
      ]);

      const txCount = Number(nombreTx);
      const propCount = Number(nombreProp);

      const txs: OnChainTransaction[] = txCount > 0
        ? (await contrat.dernieresTransactions(Math.min(txCount, 10))).map((t: any) => ({
            id: t.id,
            description: t.description,
            montant: t.montant,
            estDepense: t.estDepense,
            categorie: t.categorie,
            auteur: t.auteur,
            timestamp: t.timestamp,
            propositionId: t.propositionId,
          }))
        : [];

      const propPromises = Array.from({ length: propCount }, (_, i) =>
        contrat.propositions(i + 1).then((p: any) => ({
          id: p.id,
          description: p.description,
          montant: p.montant,
          proposeur: p.proposeur,
          timestampDebut: p.timestampDebut,
          timestampFin: p.timestampFin,
          votesOui: p.votesOui,
          votesNon: p.votesNon,
          executee: p.executee,
          approuvee: p.approuvee,
          transactionExecutee: p.transactionExecutee,
        }))
      );
      const propositions: OnChainProposition[] = await Promise.all(propPromises);
      const activeProps = propositions.filter((p) => !p.executee);

      setData({
        solde: Number(solde),
        nombreTx: txCount,
        nombreMembres: Number(nombreMembres),
        nombreVotes: activeProps.length,
        transactions: txs,
        propositions: activeProps,
        userAddress,
        isMembre,
      });
      setError(null);
    } catch (e: any) {
      setError("Erreur lecture blockchain: " + (e.reason || e.message || "Inconnue"));
    } finally {
      setLoading(false);
    }
  }, []);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError("MetaMask non détecté. Installez l'extension MetaMask.");
      return;
    }
    try {
      setStatus("connecting");
      setError(null);
      await window.ethereum.request({ method: "eth_requestAccounts" });

      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();

      if (network.chainId !== SEPOLIA_CHAIN_ID) {
        setStatus("wrong_network");
        setError("Connectez MetaMask au réseau Sepolia Testnet (chainId 11155111).");
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0xaa36a7" }],
          });
        } catch {}
        return;
      }

      const signer = await provider.getSigner();
      const contrat = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      providerRef.current = provider;
      signerRef.current = signer;
      contratRef.current = contrat;

      setStatus("connected");
      await fetchData();

      contrat.on("TransactionEnregistree", () => fetchData());
      contrat.on("VoteEnregistre", () => fetchData());

    } catch (e: any) {
      setStatus("disconnected");
      setError("Connexion refusée: " + (e.message || "Erreur inconnue"));
    }
  }, [fetchData]);

  const disconnect = useCallback(() => {
    if (contratRef.current) {
      contratRef.current.removeAllListeners();
    }
    providerRef.current = null;
    signerRef.current = null;
    contratRef.current = null;
    setStatus("disconnected");
    setData(null);
    setError(null);
  }, []);

  const vote = useCallback(async (propositionId: bigint, choix: boolean) => {
    const contrat = contratRef.current;
    if (!contrat) throw new Error("Non connecté");
    const tx = await contrat.voter(propositionId, choix);
    await tx.wait();
    await fetchData();
  }, [fetchData]);

  const enregistrerTx = useCallback(async (
    desc: string,
    montant: number,
    estDepense: boolean,
    categorie: string,
  ) => {
    const contrat = contratRef.current;
    if (!contrat) throw new Error("Non connecté");
    const tx = await contrat.enregistrerTransaction(desc, montant, estDepense, categorie, 0);
    await tx.wait();
    await fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!window.ethereum) return;
    const handleAccountsChanged = () => disconnect();
    const handleChainChanged = () => window.location.reload();
    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);
    return () => {
      window.ethereum?.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum?.removeListener("chainChanged", handleChainChanged);
    };
  }, [disconnect]);

  return {
    status,
    data,
    loading,
    error,
    connect,
    disconnect,
    refresh: fetchData,
    vote,
    enregistrerTx,
  };
}
