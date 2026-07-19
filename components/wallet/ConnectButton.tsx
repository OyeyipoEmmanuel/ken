"use client";

import { useState } from "react";
import { ChevronDown, LogOut, Wallet } from "lucide-react";
import { useAccount, useConnect, useDisconnect } from "wagmi";

function shortenAddress(address: `0x${string}`) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function clearSavedWallet() {
  if (typeof window === "undefined") return;

  for (const key of Object.keys(window.localStorage)) {
    if (key.startsWith("wagmi.")) {
      window.localStorage.removeItem(key);
    }
  }
}

export function ConnectButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingUid, setPendingUid] = useState<string>();
  const { address, connector, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect({
    mutation: {
      onSuccess: () => setIsOpen(false),
      onSettled: () => setPendingUid(undefined),
    },
  });
  const { disconnect } = useDisconnect({
    mutation: {
      onSettled: clearSavedWallet,
    },
  });

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-2">
        <div className="hidden border border-bone/20 bg-bone/[0.04] px-3 py-2 text-sm font-bold text-bone sm:block">
          <span className="text-bone/45">{connector?.name ?? "Wallet"}</span>{" "}
          {shortenAddress(address)}
        </div>
        <button
          type="button"
          onClick={() => disconnect()}
          className="inline-flex h-11 items-center gap-2 border border-bone/20 bg-bone/[0.04] px-3 text-sm font-bold text-bone transition hover:border-acid hover:text-acid"
          aria-label="Disconnect wallet"
          title="Disconnect wallet"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Disconnect</span>
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        disabled={connectors.length === 0}
        onClick={() => setIsOpen((value) => !value)}
        className="inline-flex h-11 items-center gap-2 border border-acid bg-acid px-4 text-sm font-bold text-void transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        aria-expanded={isOpen}
      >
        <Wallet className="h-4 w-4" />
        Connect
        <ChevronDown className="h-4 w-4" />
      </button>

      {isOpen ? (
        <div className="absolute right-0 top-12 z-40 mt-2 grid min-w-56 gap-2 border border-bone/16 bg-[#171713] p-2 shadow-low">
          {connectors.map((item) => {
            const pending = isPending && pendingUid === item.uid;
            const isMetaMask = item.name.toLowerCase().includes("metamask");

            return (
              <button
                key={item.uid}
                type="button"
                disabled={isPending}
                onClick={() => {
                  setPendingUid(item.uid);
                  connect({ connector: item });
                }}
                className="flex h-11 items-center justify-between gap-3 border border-bone/10 bg-void px-3 text-left text-sm font-bold text-bone transition hover:border-acid hover:text-acid disabled:cursor-wait disabled:opacity-60"
              >
                <span>{item.name}</span>
                <span className="text-xs font-medium text-bone/45">
                  {pending ? "Opening" : isMetaMask ? "Preferred" : "Fallback"}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
