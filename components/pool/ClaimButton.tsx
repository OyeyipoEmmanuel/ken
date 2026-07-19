"use client";

import { useEffect, useState } from "react";
import { BaseError } from "viem";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { CheckCircle2, ExternalLink, Gift, Wallet } from "lucide-react";
import {
  getExplorerTxUrl,
  isKenContractConfigured,
  kenContractConfig,
} from "@/lib/contract";
import { formatMon } from "@/lib/format";

function getErrorMessage(error: unknown) {
  if (error instanceof BaseError) return error.shortMessage;
  if (error instanceof Error) return error.message;
  return "The claim transaction failed.";
}

export function ClaimButton() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, isPending } = useWriteContract();
  const [hash, setHash] = useState<`0x${string}`>();
  const [error, setError] = useState<string>();

  const {
    data: claimable,
    isLoading,
    refetch,
  } = useReadContract({
    ...kenContractConfig,
    functionName: "claimablePoolShare",
    args: [address ?? "0x0000000000000000000000000000000000000000"],
    query: {
      enabled: isKenContractConfigured && Boolean(address),
    },
  });

  const { data: receipt, isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash,
    query: {
      enabled: Boolean(hash),
    },
  });

  useEffect(() => {
    if (!receipt) return;
    void refetch();
  }, [receipt, refetch]);

  const amount = claimable ?? 0n;
  const canClaim = isKenContractConfigured && isConnected && amount > 0n && !isPending && !isConfirming;

  async function claim() {
    setError(undefined);
    setHash(undefined);

    try {
      const txHash = await writeContractAsync({
        ...kenContractConfig,
        functionName: "claimPoolShare",
        args: [0n],
      });
      setHash(txHash);
    } catch (caught) {
      setError(getErrorMessage(caught));
    }
  }

  return (
    <section className="grid gap-5 border border-bone/14 bg-[#171713] p-6 text-bone shadow-low">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-acid">
            Your claim
          </p>
          <p className="mt-2 font-display text-4xl font-bold">
            {isConnected ? (isLoading ? "Reading..." : formatMon(amount)) : "Connect wallet"}
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-bone/65">
            Claimable rewards are calculated by the contract from forfeited pool funds and your confirmed eligible stake.
          </p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center border border-acid/35 bg-acid/10 text-acid">
          {isConnected ? <Gift className="h-5 w-5" /> : <Wallet className="h-5 w-5" />}
        </div>
      </div>

      {!isKenContractConfigured ? (
        <Notice>Set NEXT_PUBLIC_CONTRACT_ADDRESS before pool claims can run.</Notice>
      ) : !isConnected ? (
        <Notice>Connect the wallet that completed a commitment to check its claimable share.</Notice>
      ) : amount === 0n ? (
        <Notice>No claimable pool share yet. A wallet needs a confirmed commitment and forfeited pool funds to claim.</Notice>
      ) : null}

      {error ? (
        <div className="border border-scar/35 bg-scar/10 p-4 text-sm leading-6 text-bone">
          {error}
        </div>
      ) : null}

      {hash ? (
        <div className="border border-bone/14 bg-void p-4 text-sm text-bone/70">
          <div className="flex items-start gap-3">
            <CheckCircle2 className={`mt-0.5 h-5 w-5 ${receipt ? "text-acid" : "text-bone/45"}`} />
            <div>
              <p className="font-bold text-bone">
                {receipt ? "Pool claim confirmed onchain." : "Pool claim submitted."}
              </p>
              <a
                href={getExplorerTxUrl(hash)}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 font-mono text-xs text-acid hover:underline"
              >
                {hash.slice(0, 10)}...{hash.slice(-8)}
                <ExternalLink className="h-3 w-3" />
              </a>
              {isConfirming ? <p className="mt-2">Waiting for confirmation...</p> : null}
            </div>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        disabled={!canClaim}
        onClick={() => void claim()}
        className="inline-flex h-12 w-fit items-center justify-center gap-2 border border-acid bg-acid px-5 font-bold text-void transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:border-bone/20 disabled:bg-bone/10 disabled:text-bone/35"
      >
        <Gift className="h-4 w-4" />
        {isPending ? "Confirm in wallet" : isConfirming ? "Confirming" : "Claim pool share"}
      </button>
    </section>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="border border-bone/12 bg-void p-4 text-sm leading-6 text-bone/65">
      {children}
    </div>
  );
}
