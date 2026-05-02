import React, { createContext, useContext } from "react";
import { BlockchainState, useBlockchain } from "@/hooks/useBlockchain";

const BlockchainContext = createContext<BlockchainState | null>(null);

export function BlockchainProvider({ children }: { children: React.ReactNode }) {
  const blockchain = useBlockchain();
  return (
    <BlockchainContext.Provider value={blockchain}>
      {children}
    </BlockchainContext.Provider>
  );
}

export function useBlockchainContext(): BlockchainState {
  const ctx = useContext(BlockchainContext);
  if (!ctx) throw new Error("useBlockchainContext doit être utilisé dans BlockchainProvider");
  return ctx;
}
