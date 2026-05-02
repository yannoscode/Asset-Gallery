import React, { createContext, useContext } from "react";
import { BlockchainState, useBlockchain } from "@/hooks/useBlockchain";

const BlockchainCtx = createContext<BlockchainState | null>(null);

export function BlockchainProvider({ children }: { children: React.ReactNode }) {
  const blockchain = useBlockchain();
  return <BlockchainCtx.Provider value={blockchain}>{children}</BlockchainCtx.Provider>;
}

export function useBlockchainContext(): BlockchainState {
  const ctx = useContext(BlockchainCtx);
  if (!ctx) throw new Error("useBlockchainContext must be used inside BlockchainProvider");
  return ctx;
}
