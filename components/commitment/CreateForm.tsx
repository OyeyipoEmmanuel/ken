"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, Copy, ExternalLink, Send } from "lucide-react";
import {
  BaseError,
  decodeEventLog,
  getAddress,
  isAddress,
  parseEther,
} from "viem";
import {
  useAccount,
  useBalance,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import {
  getExplorerTxUrl,
  isKenContractConfigured,
  kenAbi,
  kenContractConfig,
} from "@/lib/contract";
import { formatMon } from "@/lib/format";

function toDatetimeLocalValue(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function getErrorMessage(error: unknown) {
  if (error instanceof BaseError) {
    return error.shortMessage;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong while sending the transaction.";
}

function getCreatedCommitmentId(
  logs: Array<{ data: `0x${string}`; topics: readonly `0x${string}`[] }>,
) {
  for (const log of logs) {
    if (log.topics.length === 0) continue;

    try {
      const topics = [...log.topics] as [`0x${string}`, ...`0x${string}`[]];
      const event = decodeEventLog({
        abi: kenAbi,
        data: log.data,
        topics,
      });

      if (event.eventName === "CommitmentCreated") {
        return event.args.id;
      }
    } catch {
      // Ignore logs from other contracts in the same transaction receipt.
    }
  }

  return undefined;
}

export function CreateForm() {
  const { address, isConnected } = useAccount();
  const { data: balance } = useBalance({ address });
  const { writeContractAsync, isPending } = useWriteContract();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [stake, setStake] = useState("");
  const [deadline, setDeadline] = useState("");
  const [witness, setWitness] = useState("");
  const [hash, setHash] = useState<`0x${string}`>();
  const [createdId, setCreatedId] = useState<bigint>();
  const [formError, setFormError] = useState<string>();
  const [copied, setCopied] = useState(false);

  const minDeadline = useMemo(
    () => toDatetimeLocalValue(new Date(Date.now() + 5 * 60_000)),
    [],
  );

  const parsedStake = useMemo(() => {
    if (!stake.trim()) return undefined;

    try {
      return parseEther(stake.trim());
    } catch {
      return undefined;
    }
  }, [stake]);

  const witnessAddress = useMemo(() => {
    if (!isAddress(witness.trim())) return undefined;
    return getAddress(witness.trim());
  }, [witness]);

  const validationErrors = useMemo(() => {
    const errors: string[] = [];

    if (!isConnected || !address) errors.push("Connect your wallet first.");
    if (!isKenContractConfigured) errors.push("Add NEXT_PUBLIC_CONTRACT_ADDRESS before creating commitments.");
    if (!title.trim()) errors.push("Add a title.");
    if (!description.trim()) errors.push("Add a description.");
    if (!parsedStake || parsedStake <= 0n) errors.push("Stake must be greater than 0 MON.");
    if (balance && parsedStake && parsedStake > balance.value) {
      errors.push("Stake cannot exceed your wallet balance.");
    }

    if (!deadline) {
      errors.push("Choose a deadline.");
    } else if (new Date(deadline).getTime() <= Date.now()) {
      errors.push("Deadline must be in the future.");
    }

    if (!witnessAddress) {
      errors.push("Enter a valid witness wallet address.");
    } else if (address && getAddress(address) === witnessAddress) {
      errors.push("You cannot witness your own commitment.");
    }

    return errors;
  }, [address, balance, deadline, description, isConnected, parsedStake, title, witnessAddress]);

  const { data: receipt, isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash,
    query: {
      enabled: Boolean(hash),
    },
  });

  useEffect(() => {
    if (!receipt) return;

    const commitmentId = getCreatedCommitmentId(receipt.logs);
    setCreatedId(commitmentId);

    if (commitmentId) {
      setTitle("");
      setDescription("");
      setStake("");
      setDeadline("");
      setWitness("");
      setFormError(undefined);
    }
  }, [receipt]);

  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const witnessUrl = createdId ? `${origin}/witness/${createdId.toString()}` : undefined;
  const canSubmit = !isPending && !isConfirming;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(undefined);
    setCreatedId(undefined);
    setCopied(false);

    if (validationErrors.length > 0 || !parsedStake || !witnessAddress) {
      setFormError(validationErrors[0] ?? "Fix the form before sending the transaction.");
      return;
    }

    const deadlineSeconds = BigInt(Math.floor(new Date(deadline).getTime() / 1000));
    const onchainDescription = `${title.trim()}\n\n${description.trim()}`;

    try {
      const txHash = await writeContractAsync({
        ...kenContractConfig,
        functionName: "createCommitment",
        args: [onchainDescription, deadlineSeconds, witnessAddress],
        value: parsedStake,
      });

      setHash(txHash);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  async function copyWitnessLink() {
    if (!witnessUrl) return;
    await navigator.clipboard.writeText(witnessUrl);
    setCopied(true);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 border border-bone/14 bg-[#171713] p-5 shadow-low sm:p-6">
      {!isKenContractConfigured ? (
        <div className="border border-acid/35 bg-acid/10 p-4 text-sm leading-6 text-bone">
          Contract address is not configured yet. Deploy Ken, then set
          <code className="mx-1 text-acid">NEXT_PUBLIC_CONTRACT_ADDRESS</code>
          in <code className="text-acid">.env.local</code> to enable real writes.
        </div>
      ) : null}

      <label className="grid gap-2">
        <span className="text-sm font-bold text-bone">Title</span>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="h-12 border border-bone/20 bg-void px-3 text-bone outline-none transition placeholder:text-bone/30 focus:border-acid"
          placeholder="Ship the client milestone"
        />
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-bold text-bone">Description</span>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="min-h-28 resize-y border border-bone/20 bg-void p-3 text-bone outline-none transition placeholder:text-bone/30 focus:border-acid"
          placeholder="What exactly needs to be true before your witness confirms?"
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2">
          <span className="flex items-center justify-between gap-3 text-sm font-bold text-bone">
            Stake amount (MON)
            {balance ? <span className="text-xs font-medium text-bone/50">Balance: {formatMon(balance.value)}</span> : null}
          </span>
          <input
            value={stake}
            onChange={(event) => setStake(event.target.value)}
            className="h-12 border border-bone/20 bg-void px-3 text-bone outline-none transition placeholder:text-bone/30 focus:border-acid"
            inputMode="decimal"
            placeholder="1.5"
          />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-bold text-bone">Deadline</span>
          <div className="flex h-12 items-center border border-bone/20 bg-void px-3 focus-within:border-acid">
            <CalendarClock className="mr-2 h-4 w-4 text-bone/45" />
            <input
              value={deadline}
              min={minDeadline}
              onChange={(event) => setDeadline(event.target.value)}
              className="w-full bg-transparent text-bone outline-none [color-scheme:dark]"
              type="datetime-local"
            />
          </div>
        </label>
      </div>

      <label className="grid gap-2">
        <span className="text-sm font-bold text-bone">Witness wallet address</span>
        <input
          value={witness}
          onChange={(event) => setWitness(event.target.value)}
          className="h-12 border border-bone/20 bg-void px-3 font-mono text-sm text-bone outline-none transition placeholder:text-bone/30 focus:border-acid"
          placeholder="0x..."
        />
      </label>

      {formError ? (
        <div className="border border-scar/35 bg-scar/10 p-4 text-sm leading-6 text-bone">
          {formError}
        </div>
      ) : null}

      {validationErrors.length > 0 ? (
        <div className="border border-bone/14 bg-void p-4 text-sm leading-6 text-bone/70">
          <p className="font-bold text-bone">Before this can go onchain:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {validationErrors.slice(0, 3).map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {hash ? (
        <div className="grid gap-3 border border-bone/14 bg-void p-4 text-sm text-bone/70">
          <div className="flex items-start gap-3">
            <CheckCircle2 className={`mt-0.5 h-5 w-5 ${receipt ? "text-acid" : "text-bone/45"}`} />
            <div>
              <p className="font-bold text-bone">
                {receipt ? "Transaction confirmed" : "Transaction submitted"}
              </p>
              <a
                href={getExplorerTxUrl(hash)}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-acid hover:underline"
              >
                {hash.slice(0, 10)}...{hash.slice(-8)}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {isConfirming ? <p>Waiting for onchain confirmation...</p> : null}

          {createdId && witnessUrl ? (
            <div className="grid gap-3 border-t border-bone/10 pt-3">
              <p className="font-bold text-bone">Commitment #{createdId.toString()} is live.</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Link
                  href={`/commitment/${createdId.toString()}`}
                  className="inline-flex h-11 items-center justify-center border border-acid bg-acid px-4 font-bold text-void"
                >
                  View commitment
                </Link>
                <button
                  type="button"
                  onClick={copyWitnessLink}
                  className="inline-flex h-11 items-center justify-center gap-2 border border-bone/20 px-4 font-bold text-bone hover:border-acid hover:text-acid"
                >
                  <Copy className="h-4 w-4" />
                  {copied ? "Copied" : "Copy witness link"}
                </button>
              </div>
              <p className="break-all font-mono text-xs text-bone/55">{witnessUrl}</p>
            </div>
          ) : receipt ? (
            <p>Confirmed, but the created commitment ID was not found in the receipt logs.</p>
          ) : null}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={!canSubmit}
        className="inline-flex h-12 items-center justify-center gap-2 border border-acid bg-acid px-5 font-bold text-void transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:border-bone/20 disabled:bg-bone/10 disabled:text-bone/35"
      >
        <Send className="h-4 w-4" />
        {isPending ? "Confirm in wallet" : isConfirming ? "Confirming" : "Create commitment"}
      </button>
    </form>
  );
}



