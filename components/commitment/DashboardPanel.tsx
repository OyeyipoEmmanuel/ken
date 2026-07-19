"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AlertTriangle, CircleDashed, Clock3, Eye, Plus, UserCheck } from "lucide-react";
import { getAddress } from "viem";
import { useAccount, useReadContract, useReadContracts } from "wagmi";
import { isKenContractConfigured, kenContractConfig } from "@/lib/contract";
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

type DashboardCommitment = ContractCommitment & {
  id: bigint;
  statusLabel: CommitmentStatus;
  title: string;
  body: string;
};

const statusLabels: CommitmentStatus[] = ["Pending", "Confirmed", "Failed"];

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

function isSameAddress(left?: `0x${string}`, right?: `0x${string}`) {
  if (!left || !right) return false;
  return getAddress(left) === getAddress(right);
}

function sortCommitments(items: DashboardCommitment[]) {
  return [...items].sort((a, b) => {
    if (a.statusLabel !== b.statusLabel) {
      if (a.statusLabel === "Pending") return -1;
      if (b.statusLabel === "Pending") return 1;
    }

    return Number(a.deadline - b.deadline);
  });
}

export function DashboardPanel() {
  const { address, isConnected } = useAccount();
  const { data: nextCommitmentId, isLoading: isLoadingCount } = useReadContract({
    ...kenContractConfig,
    functionName: "nextCommitmentId",
    query: {
      enabled: isKenContractConfigured,
    },
  });

  const ids = useMemo(() => {
    if (!nextCommitmentId || nextCommitmentId <= 1n) return [];
    const count = Number(nextCommitmentId - 1n);
    return Array.from({ length: count }, (_, index) => BigInt(index + 1));
  }, [nextCommitmentId]);

  const commitmentReads = useMemo(
    () =>
      ids.map((id) => ({
        ...kenContractConfig,
        functionName: "getCommitment" as const,
        args: [id] as const,
      })),
    [ids],
  );

  const { data: readResults, isLoading: isLoadingCommitments } = useReadContracts({
    contracts: commitmentReads,
    query: {
      enabled: isKenContractConfigured && ids.length > 0,
    },
  });

  const commitments = useMemo(() => {
    if (!readResults) return [];

    return readResults.flatMap((result, index) => {
      if (result.status !== "success" || !result.result) return [];

      const commitment = result.result as ContractCommitment;
      const details = getCommitmentParts(commitment.description);

      return [
        {
          ...commitment,
          id: ids[index],
          statusLabel: statusLabels[commitment.status] ?? "Failed",
          title: details.title,
          body: details.body,
        },
      ];
    });
  }, [ids, readResults]);

  const myCommitments = useMemo(
    () => sortCommitments(commitments.filter((item) => isSameAddress(item.creator, address))),
    [address, commitments],
  );
  const witnessing = useMemo(
    () => sortCommitments(commitments.filter((item) => isSameAddress(item.witness, address))),
    [address, commitments],
  );

  const activeStake = myCommitments
    .filter((item) => item.statusLabel === "Pending")
    .reduce((total, item) => total + item.stake, 0n);
  const completedCount = myCommitments.filter((item) => item.statusLabel === "Confirmed").length;
  const failedCount = myCommitments.filter((item) => item.statusLabel === "Failed").length;
  const successRate = myCommitments.length
    ? Math.round((completedCount / myCommitments.length) * 100)
    : 0;
  const pendingWitnessCount = witnessing.filter((item) => item.statusLabel === "Pending").length;
  const isLoading = isLoadingCount || isLoadingCommitments;

  if (!isKenContractConfigured) {
    return (
      <Notice title="Contract not configured">
        Set NEXT_PUBLIC_CONTRACT_ADDRESS before the dashboard can read live commitments.
      </Notice>
    );
  }

  if (!isConnected || !address) {
    return (
      <Notice title="Connect a wallet">
        The dashboard is scoped to your wallet. Connect MetaMask to see commitments you created or were asked to witness.
      </Notice>
    );
  }

  return (
    <section className="grid gap-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="My commitments" value={myCommitments.length.toString()} />
        <StatTile label="Active stake" value={formatMon(activeStake)} />
        <StatTile label="Success rate" value={`${successRate}%`} />
        <StatTile label="To witness" value={pendingWitnessCount.toString()} />
      </div>

      {isLoading ? (
        <div className="border border-bone/14 bg-[#171713] p-6 text-bone/70">
          Reading live commitments from Monad...
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1fr_0.92fr]">
        <CommitmentSection
          title="My commitments"
          subtitle={`${completedCount} completed, ${failedCount} failed`}
          emptyTitle="No commitments yet"
          emptyDescription="Create your first commitment and it will appear here with live status from the contract."
          emptyHref="/create"
          emptyAction="Make a commitment"
          items={myCommitments}
          mode="creator"
        />
        <CommitmentSection
          title="I am witnessing"
          subtitle={`${pendingWitnessCount} waiting for your action`}
          emptyTitle="Nothing to witness"
          emptyDescription="When someone nominates your wallet as witness, the commitment appears here."
          items={witnessing}
          mode="witness"
        />
      </div>
    </section>
  );
}

function CommitmentSection({
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
  emptyHref,
  emptyAction,
  items,
  mode,
}: {
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyHref?: string;
  emptyAction?: string;
  items: DashboardCommitment[];
  mode: "creator" | "witness";
}) {
  return (
    <section className="border border-bone/14 bg-[#171713] p-5 shadow-low sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-bone">{title}</h2>
          <p className="mt-1 text-sm text-bone/55">{subtitle}</p>
        </div>
      </div>

      {items.length > 0 ? (
        <div className="grid gap-3">
          {items.map((item) => (
            <CommitmentRow key={`${mode}-${item.id.toString()}`} item={item} mode={mode} />
          ))}
        </div>
      ) : (
        <EmptyPanel
          title={emptyTitle}
          description={emptyDescription}
          href={emptyHref}
          action={emptyAction}
        />
      )}
    </section>
  );
}

function CommitmentRow({ item, mode }: { item: DashboardCommitment; mode: "creator" | "witness" }) {
  const href = mode === "creator" ? `/commitment/${item.id.toString()}` : `/witness/${item.id.toString()}`;
  const isOverdue = item.statusLabel === "Pending" && BigInt(Math.floor(Date.now() / 1000)) > item.deadline;

  return (
    <Link
      href={href}
      className="grid gap-3 border border-bone/10 bg-void p-4 transition hover:border-acid/70 sm:grid-cols-[1fr_auto] sm:items-center"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-display text-xl font-bold text-bone">{item.title}</p>
          <StatusBadge status={item.statusLabel} overdue={isOverdue} />
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-bone/60">
          {item.body || "No extra description."}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-bone/45">
          <span>#{item.id.toString()}</span>
          <span>{mode === "creator" ? `Witness ${formatAddress(item.witness)}` : `Creator ${formatAddress(item.creator)}`}</span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-3 w-3" />
            {getDateLabel(item.deadline)}
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 sm:grid sm:justify-items-end">
        <p className="font-display text-lg font-bold text-acid">{formatMon(item.stake)}</p>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-bone/45">
          {mode === "creator" ? <Eye className="h-3 w-3" /> : <UserCheck className="h-3 w-3" />}
          Open
        </span>
      </div>
    </Link>
  );
}

function StatusBadge({ status, overdue }: { status: CommitmentStatus; overdue: boolean }) {
  const label = overdue ? "Overdue" : status;
  const color =
    status === "Confirmed"
      ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
      : status === "Failed"
        ? "border-scar/50 bg-scar/10 text-scar"
        : overdue
          ? "border-scar/50 bg-scar/10 text-scar"
          : "border-acid/45 bg-acid/10 text-acid";

  return (
    <span className={`inline-flex h-7 items-center border px-2 text-xs font-bold uppercase ${color}`}>
      {label}
    </span>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-bone/14 bg-[#171713] p-4">
      <p className="text-xs font-bold uppercase text-bone/45">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-bone">{value}</p>
    </div>
  );
}

function EmptyPanel({
  title,
  description,
  href,
  action,
}: {
  title: string;
  description: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="border border-dashed border-bone/18 bg-void p-6">
      <CircleDashed className="h-8 w-8 text-acid" />
      <h3 className="mt-5 font-display text-2xl font-bold text-bone">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-bone/62">{description}</p>
      {href && action ? (
        <Link
          href={href}
          className="mt-5 inline-flex h-11 items-center gap-2 border border-acid bg-acid px-4 font-bold text-void"
        >
          <Plus className="h-4 w-4" />
          {action}
        </Link>
      ) : null}
    </div>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-bone/14 bg-[#171713] p-6 text-bone shadow-low">
      <AlertTriangle className="h-8 w-8 text-acid" />
      <h2 className="mt-5 font-display text-3xl font-bold">{title}</h2>
      <p className="mt-3 max-w-2xl leading-7 text-bone/65">{children}</p>
    </section>
  );
}
