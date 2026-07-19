"use client";

import { useReadContracts } from "wagmi";
import { isKenContractConfigured, kenContractConfig } from "@/lib/contract";
import { formatMon } from "@/lib/format";

type LiveStatsStripProps = {
  totalCommitments?: string;
  totalStaked?: string;
  currentPool?: string;
};

export function LiveStatsStrip({
  totalCommitments,
  totalStaked,
  currentPool,
}: LiveStatsStripProps) {
  const { data, isLoading, error } = useReadContracts({
    contracts: [
      {
        ...kenContractConfig,
        functionName: "totalCommitments",
      },
      {
        ...kenContractConfig,
        functionName: "totalStaked",
      },
      {
        ...kenContractConfig,
        functionName: "currentEpochPool",
      },
    ],
    query: {
      enabled: isKenContractConfigured,
    },
  });

  const liveTotalCommitments =
    data?.[0]?.status === "success" ? data[0].result.toString() : undefined;
  const liveTotalStaked =
    data?.[1]?.status === "success" ? formatMon(data[1].result) : undefined;
  const liveCurrentPool =
    data?.[2]?.status === "success" ? formatMon(data[2].result) : undefined;

  const stats = [
    ["Commitments", liveTotalCommitments ?? totalCommitments],
    ["Total staked", liveTotalStaked ?? totalStaked],
    ["Current pool", liveCurrentPool ?? currentPool],
  ];
  const hasLiveStats = stats.every(([, value]) => value);

  return (
    <section className="border-y border-bone/12 bg-bone/[0.03]">
      <div className="mx-auto grid w-full max-w-6xl gap-4 px-5 py-6 sm:px-8 lg:grid-cols-[auto_1fr] lg:items-center">
        <p className="font-display text-lg font-bold text-bone">
          Contract stats
        </p>
        {hasLiveStats ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {stats.map(([label, value]) => (
              <div key={label} className="border border-bone/12 bg-void p-4">
                <p className="text-xs font-bold uppercase text-ash">{label}</p>
                <p className="mt-1 font-display text-2xl font-bold text-acid">
                  {value}
                </p>
              </div>
            ))}
          </div>
        ) : isKenContractConfigured && isLoading ? (
          <p className="text-sm leading-6 text-bone/62">
            Reading contract stats from Monad testnet...
          </p>
        ) : isKenContractConfigured && error ? (
          <p className="text-sm leading-6 text-bone/62">
            Contract stats are configured, but the RPC read failed. No demo numbers are shown here.
          </p>
        ) : (
          <p className="text-sm leading-6 text-bone/62">
            Ready for live contract reads once the Ken contract is deployed.
            No demo numbers are shown here.
          </p>
        )}
      </div>
    </section>
  );
}
