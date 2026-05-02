import { ethers } from "ethers";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CONTRACT_ABI,
  CONTRACT_ADDRESS,
  OnChainProposal,
  SEPOLIA_CHAIN_HEX,
  SEPOLIA_CHAIN_ID,
} from "@/constants/blockchain";

export type WalletStatus = "disconnected" | "connecting" | "connected" | "wrong_network";

export interface BlockchainData {
  userAddress: string;
  ethBalance: string;
  nombrePropositions: number;
  quorum: number;
  proposals: OnChainProposal[];
  isMembre: boolean;
  isTresorier: boolean;
  fondsRetrait: bigint;
}

export interface BlockchainState {
  status: WalletStatus;
  data: BlockchainData | null;
  loading: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  refresh: () => Promise<void>;
  vote: (id: number, pour: boolean) => Promise<string>;
  proposerDepense: (
    beneficiaire: string,
    montantFcfa: number,
    description: string,
    delaiJours: number
  ) => Promise<string>;
}

declare const window: any;

const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

export async function readContractRpc(func: string, params: any[] = []): Promise<any> {
  const iface = new ethers.Interface(CONTRACT_ABI);
  const data = iface.encodeFunctionData(func, params);
  const res = await fetch(RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0", id: 1, method: "eth_call",
      params: [{ to: CONTRACT_ADDRESS, data }, "latest"],
    }),
  });
  const json = await res.json();
  if (json.error) throw new Error(json.error.message);
  return iface.decodeFunctionResult(func, json.result);
}

export function useBlockchain(): BlockchainState {
  const [status, setStatus] = useState<WalletStatus>("disconnected");
  const [data, setData] = useState<BlockchainData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const providerRef = useRef<any>(null);
  const signerRef = useRef<any>(null);
  const contratRef = useRef<any>(null);

  const fetchData = useCallback(async () => {
    const contrat = contratRef.current;
    const signer = signerRef.current;
    const provider = providerRef.current;
    if (!contrat || !signer || !provider) return;

    try {
      setLoading(true);
      const userAddress = await signer.getAddress();

      const [balWei, memberRole, treasRole, nProp, quorumVal] = await Promise.all([
        provider.getBalance(CONTRACT_ADDRESS),
        contrat.MEMBER_ROLE(),
        contrat.TREASURER_ROLE(),
        contrat.nombrePropositions(),
        contrat.quorum(),
      ]);

      const [isMembre, isTresorier, fondsRetrait] = await Promise.all([
        contrat.hasRole(memberRole, userAddress),
        contrat.hasRole(treasRole, userAddress),
        contrat.fondsDisponiblesAuRetrait(userAddress),
      ]);

      const count = Number(nProp);
      const propPromises = Array.from({ length: count }, (_, i) =>
        contrat.propositions(i).then((p: any) => ({
          id: i,
          beneficiaire: p.beneficiaire,
          montant: p.montant,
          description: p.description,
          dateFinVote: p.dateFinVote,
          executee: p.executee,
          votesPour: p.votesPour,
          votesContre: p.votesContre,
        } as OnChainProposal))
      );
      const proposals = await Promise.all(propPromises);

      setData({
        userAddress,
        ethBalance: ethers.formatEther(balWei),
        nombrePropositions: count,
        quorum: Number(quorumVal),
        proposals,
        isMembre,
        isTresorier,
        fondsRetrait,
      });
      setError(null);
    } catch (e: any) {
      setError(e.reason || e.message || "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }, []);

  const connect = useCallback(async () => {
    const eth = typeof window !== "undefined" ? window.ethereum : undefined;
    if (!eth) {
      setError("MetaMask non détecté. Ouvrez cette page dans un navigateur avec MetaMask installé.");
      return;
    }
    try {
      setStatus("connecting");
      setError(null);
      await eth.request({ method: "eth_requestAccounts" });

      const provider = new ethers.BrowserProvider(eth);
      const network = await provider.getNetwork();

      if (network.chainId !== SEPOLIA_CHAIN_ID) {
        setStatus("wrong_network");
        setError("Basculez MetaMask sur le réseau Sepolia (chainId 11155111).");
        try {
          await eth.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: SEPOLIA_CHAIN_HEX }],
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
    } catch (e: any) {
      setStatus("disconnected");
      setError(e.message || "Connexion refusée");
    }
  }, [fetchData]);

  const disconnect = useCallback(() => {
    contratRef.current = null;
    providerRef.current = null;
    signerRef.current = null;
    setStatus("disconnected");
    setData(null);
    setError(null);
  }, []);

  const vote = useCallback(async (id: number, pour: boolean): Promise<string> => {
    const contrat = contratRef.current;
    if (!contrat) throw new Error("Non connecté à MetaMask");
    const tx = await contrat.voter(id, pour);
    const receipt = await tx.wait();
    await fetchData();
    return receipt.hash;
  }, [fetchData]);

  const proposerDepense = useCallback(async (
    beneficiaire: string,
    montantFcfa: number,
    description: string,
    delaiJours: number
  ): Promise<string> => {
    const contrat = contratRef.current;
    if (!contrat) throw new Error("Non connecté à MetaMask");
    const tx = await contrat.proposerDepense(beneficiaire, montantFcfa, description, delaiJours);
    const receipt = await tx.wait();
    await fetchData();
    return receipt.hash;
  }, [fetchData]);

  useEffect(() => {
    const eth = typeof window !== "undefined" ? window.ethereum : undefined;
    if (!eth) return;
    const onAccounts = () => disconnect();
    const onChain = () => {
      if (typeof window !== "undefined") window.location.reload();
    };
    eth.on("accountsChanged", onAccounts);
    eth.on("chainChanged", onChain);
    return () => {
      eth.removeListener?.("accountsChanged", onAccounts);
      eth.removeListener?.("chainChanged", onChain);
    };
  }, [disconnect]);

  return { status, data, loading, error, connect, disconnect, refresh: fetchData, vote, proposerDepense };
}
