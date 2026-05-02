import { useEffect, useState } from "react";
import { CONTRACT_ADDRESS } from "@/constants/blockchain";

const SEPOLIA_RPC = "https://ethereum-sepolia-rpc.publicnode.com";

interface SepoliaData {
  ethBalance: string;
  nombrePropositions: number;
  quorum: number;
  isVerified: boolean;
  loading: boolean;
  error: string | null;
}

async function rpcCall(method: string, params: unknown[]) {
  const res = await fetch(SEPOLIA_RPC, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", method, params, id: 1 }),
  });
  const json = await res.json();
  if (json.error) throw new Error(json.error.message);
  return json.result;
}

function hexToNumber(hex: string): number {
  return parseInt(hex, 16);
}

export function useSepoliaData(): SepoliaData {
  const [state, setState] = useState<SepoliaData>({
    ethBalance: "0.0000",
    nombrePropositions: 0,
    quorum: 0,
    isVerified: false,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function fetch() {
      try {
        // Read ETH balance of the contract
        const balHex = await rpcCall("eth_getBalance", [CONTRACT_ADDRESS, "latest"]);
        const wei = BigInt(balHex);
        const eth = Number(wei) / 1e18;

        // Read nombrePropositions (public uint256, slot 0 of the struct after OZ slots)
        // nombrePropositions is at storage slot — use eth_call with the getter
        // selector: keccak256("nombrePropositions()") = 0xda35c664
        const propHex = await rpcCall("eth_call", [
          { to: CONTRACT_ADDRESS, data: "0xda35c664" },
          "latest",
        ]);
        const propCount = hexToNumber(propHex);

        // selector: keccak256("quorum()") = 0x1f7b6d32
        const quorumHex = await rpcCall("eth_call", [
          { to: CONTRACT_ADDRESS, data: "0x1f7b6d32" },
          "latest",
        ]);
        const quorumVal = hexToNumber(quorumHex);

        if (!cancelled) {
          setState({
            ethBalance: eth.toFixed(4),
            nombrePropositions: propCount,
            quorum: quorumVal,
            isVerified: true,
            loading: false,
            error: null,
          });
        }
      } catch (e: any) {
        if (!cancelled) {
          setState((prev) => ({
            ...prev,
            isVerified: false,
            loading: false,
            error: e.message,
          }));
        }
      }
    }

    fetch();
    const interval = setInterval(fetch, 30_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return state;
}
