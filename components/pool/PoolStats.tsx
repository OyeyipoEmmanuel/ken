"use client";

import { useReadContract } from "wagmi";
import { isKenContractConfigured, kenContractConfig } from "@/lib/contract";
import { formatMon } from "@/lib/format";

export function PoolStats() {
  const { data, isLoading, error } = useReadContract({
    ...kenContractConfig,
    functionName: "currentEpochPool",
    query: {
      enabled: isKenContractConfigured,
    },
  });

  return (
    <section className="border border-bone/14 bg-[#171713] p-6 shadow-low">
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-acid">
        Current pool
      </p>
      <p className="mt-2 font-display text-4xl font-bold text-bone">
        {isKenContractConfigured
          ? isLoading
            ? "Reading..."
            : data !== undefined
              ? formatMon(data)
              : "Unavailable"
          : "Not deployed"}
      </p>
      <p className="mt-2 text-sm leading-6 text-bone/65">
        {isKenContractConfigured
          ? error
            ? "The contract read failed. Check your RPC URL and contract address."
            : "Read directly from currentEpochPool() on the configured Ken contract."
          : "Set NEXT_PUBLIC_CONTRACT_ADDRESS after deployment to enable live pool reads."}
      </p>
    </section>
  );
}
