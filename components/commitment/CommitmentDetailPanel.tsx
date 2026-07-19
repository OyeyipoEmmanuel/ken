"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Copy,
  ExternalLink,
  TimerReset,
} from "lucide-react";
import { BaseError } from "viem";
import {
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import {
  getExplorerTxUrl,
  isKenContractConfigured,
  kenContractConfig,
} from "@/lib/contract";
import { formatAddress, formatMon } from "@/lib/format";
import type { CommitmentStatus } from "@/lib/types";

type ContractCommitment = {
  creator: `0x${string}`;
  witness: `0x${string}`;
  stake: bigint;
  deadline: bigint;
  description: string;
  status: number;
};

const statusLabels: CommitmentStatus[] = ["Pending", "Confirmed", "Failed"];

function getErrorMessage(error: unknown) {
  if (error instanceof BaseError) return error.shortMessage;
  if (error instanceof Error) return error.message;
  return "The transaction failed.";
}

function getCommitmentParts(description: string) {
  const [title, ...rest] = description.split("\n\n");
  return {
    title: title || "Untitled commitment",
    body: rest.join("\n\n").trim(),
  };
}

function getDateLabel(timestamp: bigint) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(Number(timestamp) * 1000));
}

function parseCommitmentId(id: string) {
  if (!/^\d+$/.test(id)) return undefined;
  return BigInt(id);
}

export function CommitmentDetailPanel({ id }: { id: string }) {
  const commitmentId = useMemo(() => parseCommitmentId(id), [id]);
  const { writeContractAsync, isPending } = useWriteContract();
  const [hash, setHash] = useState<`0x${string}`>();
  const [error, setError] = useState<string>();
  const [copied, setCopied] = useState(false);

  const {
    data,
    error: readError,
    isLoading,
    refetch,
  } = useReadContract({
    ...kenContractConfig,
    functionName: "getCommitment",
    args: [commitmentId ?? 0n],
    query: {
      enabled: isKenContractConfigured && commitmentId !== undefined,
      retry: false,
    },
  });

  const commitment = data as ContractCommitment | undefined;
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

  const status = commitment
    ? statusLabels[commitment.status] ?? "Failed"
    : undefined;
  const details = commitment
    ? getCommitmentParts(commitment.description)
    : undefined;
  const nowSeconds = BigInt(Math.floor(Date.now() / 1000));
  const isOverdue = Boolean(commitment && nowSeconds > commitment.deadline);
  const canSettle = Boolean(
    commitmentId !== undefined && status === "Pending" && isOverdue && !isPending && !isConfirming,
  );
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const witnessUrl = commitmentId ? `${origin}/witness/${commitmentId.toString()}` : undefined;

  async function copyWitnessLink() {
    if (!witnessUrl) return;
    await navigator.clipboard.writeText(witnessUrl);
    setCopied(true);
  }

  async function settleTimeout() {
    if (commitmentId === undefined) return;

    setError(undefined);
    setHash(undefined);

    try {
      const txHash = await writeContractAsync({
        ...kenContractConfig,
        functionName: "settleTimeout",
        args: [commitmentId],
      });
      setHash(txHash);
    } catch (caught) {
      setError(getErrorMessage(caught));
    }
  }

  if (commitmentId === undefined) {
    return (
      <section className="border border-scar/35 bg-scar/10 p-6 text-bone">
        <h1 className="font-display text-3xl font-bold">Invalid commitment ID</h1>
        <p className="mt-3 text-bone/70">This commitment link does not point to a numeric commitment.</p>
      </section>
    );
  }

  if (!isKenContractConfigured) {
    return (
      <section className="border border-acid/35 bg-acid/10 p-6 text-bone">
        <h1 className="font-display text-3xl font-bold">Contract not configured</h1>
        <p className="mt-3 text-bone/70">Set NEXT_PUBLIC_CONTRACT_ADDRESS before viewing commitments.</p>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="border border-bone/14 bg-[#171713] p-6 text-bone shadow-low">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-acid">Commitment detail</p>
        <h1 className="mt-3 font-display text-4xl font-bold">Reading commitment...</h1>
      </section>
    );
  }

  if (readError || !commitment || !details || !status) {
    return (
      <section className="border border-scar/35 bg-scar/10 p-6 text-bone">
        <h1 className="font-display text-3xl font-bold">Commitment not found</h1>
        <p className="mt-3 text-bone/70">The contract could not return commitment #{id}.</p>
      </section>
    );
  }

  return (
    <section className="grid gap-6">
      <div className="border border-bone/14 bg-[#171713] p-5 text-bone shadow-low sm:p-6">
        <div className="flex flex-col gap-4 border-b border-bone/10 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-acid">
              Commitment #{id}
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">
              {details.title}
            </h1>
            {details.body ? (
              <p className="mt-4 max-w-2xl whitespace-pre-wrap leading-7 text-bone/70">
                {details.body}
              </p>
            ) : null}
          </div>
          <span className="inline-flex h-9 w-fit items-center border border-acid/45 bg-acid/10 px-3 text-sm font-bold uppercase text-acid">
            {status}
          </span>
        </div>

        <div className="grid gap-3 py-5 sm:grid-cols-2 lg:grid-cols-4">
          <InfoTile label="Stake" value={formatMon(commitment.stake)} />
          <InfoTile label="Deadline" value={getDateLabel(commitment.deadline)} icon={<Clock3 className="h-4 w-4" />} />
          <InfoTile label="Creator" value={formatAddress(commitment.creator)} mono />
          <InfoTile label="Witness" value={formatAddress(commitment.witness)} mono />
        </div>

        <div className="grid gap-4 border-t border-bone/10 pt-5">
          <div className="grid gap-3 border border-bone/12 bg-void p-4">
            <p className="text-sm font-bold text-bone">Witness link</p>
            <p className="break-all font-mono text-xs text-bone/55">{witnessUrl}</p>
            <button
              type="button"
              onClick={copyWitnessLink}
              className="inline-flex h-11 w-fit items-center justify-center gap-2 border border-bone/20 px-4 font-bold text-bone hover:border-acid hover:text-acid"
            >
              <Copy className="h-4 w-4" />
              {copied ? "Copied" : "Copy witness link"}
            </button>
          </div>

          {status === "Pending" && isOverdue ? (
            <div className="grid gap-3 border border-scar/35 bg-scar/10 p-4">
              <div className="flex items-start gap-3 text-sm leading-6 text-bone/75">
                <AlertTriangle className="mt-0.5 h-5 w-5 text-scar" />
                <p>
                  The deadline has passed and the witness has not confirmed. Anyone can settle this now, sending the stake to the pool.
                </p>
              </div>
              <button
                type="button"
                disabled={!canSettle}
                onClick={() => void settleTimeout()}
                className="inline-flex h-12 w-fit items-center justify-center gap-2 border border-scar/70 bg-scar/10 px-5 font-bold text-bone transition hover:border-scar disabled:cursor-not-allowed disabled:opacity-50"
              >
                <TimerReset className="h-4 w-4" />
                Settle timeout
              </button>
            </div>
          ) : status === "Pending" ? (
            <div className="flex items-start gap-3 border border-bone/12 bg-void p-4 text-sm leading-6 text-bone/70">
              <Clock3 className="mt-0.5 h-5 w-5 text-acid" />
              <p>Waiting for the nominated witness to confirm or reject before the deadline.</p>
            </div>
          ) : (
            <div className="flex items-start gap-3 border border-bone/12 bg-void p-4 text-sm leading-6 text-bone/70">
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-acid" />
              <p>This commitment is {status.toLowerCase()} and no longer accepts creator actions.</p>
            </div>
          )}
        </div>
      </div>

      {error ? (
        <div className="border border-scar/35 bg-scar/10 p-4 text-sm leading-6 text-bone">
          {error}
        </div>
      ) : null}

      {hash ? (
        <div className="border border-bone/14 bg-void p-4 text-sm text-bone/70">
          <p className="font-bold text-bone">
            {receipt ? "Timeout settlement confirmed onchain." : "Timeout settlement submitted."}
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
      ) : null}

      <Link href="/dashboard" className="text-sm font-bold text-bone/55 hover:text-acid">
        Back to dashboard
      </Link>
    </section>
  );
}

function InfoTile({
  label,
  value,
  icon,
  mono = false,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="border border-bone/10 bg-void p-4">
      <p className="text-xs font-bold uppercase text-bone/45">{label}</p>
      <p className={`mt-2 flex items-center gap-2 text-sm font-bold text-bone ${mono ? "font-mono" : ""}`}>
        {icon}
        {value}
      </p>
    </div>
  );
}
