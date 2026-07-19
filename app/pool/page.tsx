import { ClaimButton } from "@/components/pool/ClaimButton";
import { PoolStats } from "@/components/pool/PoolStats";

export default function PoolPage() {
  return (
    <main className="min-h-[calc(100svh-80px)] bg-void text-bone">
      <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-acid">
          Redemption pool
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
          Failure funds follow-through
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-bone/65">
          Rejected and timed-out stakes stay in the pool. Wallets with confirmed commitments can claim their onchain share.
        </p>
        <div className="mt-8 grid gap-6">
          <PoolStats />
          <ClaimButton />
        </div>
      </div>
    </main>
  );
}
