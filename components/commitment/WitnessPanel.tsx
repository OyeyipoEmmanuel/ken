"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  ExternalLink,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { BaseError, getAddress } from "viem";
import {
  useAccount,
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

export function WitnessPanel({ id }: { id: string }) {
  const commitmentId = useMemo(() => parseCommitmentId(id), [id]);
  const { address, isConnected } = useAccount();
  const { writeContractAsync, isPending } = useWriteContract();
  const [hash, setHash] = useState<`0x${string}`>();
  const [action, setAction] = useState<"confirm" | "reject">();
  const [error, setError] = useState<string>();
  const [confirmReject, setConfirmReject] = useState(false);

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
  const normalizedAccount = address ? getAddress(address) : undefined;
  const normalizedWitness = commitment ? getAddress(commitment.witness) : undefined;
  const isWitness = Boolean(
    normalizedAccount && normalizedWitness && normalizedAccount === normalizedWitness,
  );
  const isPendingStatus = status === "Pending";
  const canAct = Boolean(
    commitmentId !== undefined && isConnected && isWitness && isPendingStatus && !isPending && !isConfirming,
  );

  async function sendWitnessAction(nextAction: "confirm" | "reject") {
    if (commitmentId === undefined) return;

    setError(undefined);
    setHash(undefined);
    setAction(nextAction);

    try {
      const txHash = await writeContractAsync({
        ...kenContractConfig,
        functionName: nextAction === "confirm" ? "confirmComplete" : "markFailed",
        args: [commitmentId],
      });
      setHash(txHash);
      setConfirmReject(false);
    } catch (caught) {
      setError(getErrorMessage(caught));
      setAction(undefined);
    }
  }

  if (commitmentId === undefined) {
    return (
      <section className="border border-scar/35 bg-scar/10 p-6 text-bone">
        <h1 className="font-display text-3xl font-bold">Invalid commitment ID</h1>
        <p className="mt-3 text-bone/70">This witness link does not point to a numeric commitment.</p>
      </section>
    );
  }

  if (!isKenContractConfigured) {
    return (
      <section className="border border-acid/35 bg-acid/10 p-6 text-bone">
        <h1 className="font-display text-3xl font-bold">Contract not configured</h1>
        <p className="mt-3 text-bone/70">Set NEXT_PUBLIC_CONTRACT_ADDRESS before using witness actions.</p>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="border border-bone/14 bg-[#171713] p-6 text-bone shadow-low">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-acid">Witness review</p>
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
              Witness review #{id}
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

        <div className="border-t border-bone/10 pt-5">
          {!isConnected ? (
            <Notice icon={<AlertTriangle className="h-5 w-5" />}>
              Connect the nominated witness wallet to confirm or reject this commitment.
            </Notice>
          ) : !isWitness ? (
            <Notice icon={<ShieldCheck className="h-5 w-5" />}>
              You can view this commitment, but only {formatAddress(commitment.witness)} can take witness action.
            </Notice>
          ) : !isPendingStatus ? (
            <Notice icon={<CheckCircle2 className="h-5 w-5" />}>
              This commitment is already {status.toLowerCase()} and cannot be changed.
            </Notice>
          ) : (
            <div className="grid gap-4">
              <p className="text-sm leading-6 text-bone/65">
                Your action is onchain. Confirming refunds the creator. Rejecting forfeits the stake to the pool.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={!canAct}
                  onClick={() => void sendWitnessAction("confirm")}
                  className="inline-flex h-12 items-center justify-center gap-2 border border-acid bg-acid px-5 font-bold text-void transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm they did it
                </button>
                <button
                  type="button"
                  disabled={!canAct}
                  onClick={() => {
                    if (!confirmReject) {
                      setConfirmReject(true);
                      return;
                    }
                    void sendWitnessAction("reject");
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 border border-scar/70 bg-scar/10 px-5 font-bold text-bone transition hover:border-scar disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" />
                  {confirmReject ? "Confirm rejection" : "They did not do it"}
                </button>
              </div>
              {confirmReject ? (
                <p className="text-sm text-scar">
                  Click confirm rejection once more to forfeit the stake to the pool.
                </p>
              ) : null}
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
            {receipt
              ? `${action === "confirm" ? "Confirmation" : "Rejection"} confirmed onchain.`
              : `${action === "confirm" ? "Confirmation" : "Rejection"} submitted.`}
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

function Notice({ children, icon }: { children: React.ReactNode; icon: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 border border-bone/12 bg-void p-4 text-sm leading-6 text-bone/70">
      <span className="mt-0.5 text-acid">{icon}</span>
      <p>{children}</p>
    </div>
  );
}
