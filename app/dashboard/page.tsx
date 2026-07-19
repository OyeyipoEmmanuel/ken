import { DashboardPanel } from "@/components/commitment/DashboardPanel";

export default function DashboardPage() {
  return (
    <main className="min-h-[calc(100svh-80px)] bg-void text-bone">
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-acid">
            Live dashboard
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
            Commitments you can actually find
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-bone/65">
            Reads live records from the Ken contract and filters them by your connected wallet.
          </p>
        </div>
        <DashboardPanel />
      </div>
    </main>
  );
}
