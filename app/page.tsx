import Link from "next/link";
import { ArrowDown, ArrowRight, TimerReset } from "lucide-react";
import { CommitmentPreview } from "@/components/landing/CommitmentPreview";
import { FinalCta } from "@/components/landing/FinalCta";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { LiveStatsStrip } from "@/components/landing/LiveStatsStrip";
import { WitnessCase } from "@/components/landing/WitnessCase";

export default function Home() {
  return (
    <main className="bg-void text-bone">
      <section className="mx-auto grid min-h-[calc(100svh-80px)] w-full max-w-6xl items-center gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:py-10">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 border border-bone/18 bg-bone/[0.04] px-3 py-2 text-xs font-bold uppercase text-acid">
            <TimerReset className="h-4 w-4" />
            Deadlines with teeth
          </p>
          <h1 className="max-w-4xl font-display text-5xl font-bold leading-[0.95] text-bone sm:text-6xl lg:text-7xl">
            Put your money where your word is.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-bone/70">
            Stake MON on a goal, nominate a real witness, and let their onchain
            call decide whether your stake comes back or joins the pool.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/create"
              className="inline-flex h-12 items-center justify-center gap-2 border border-acid bg-acid px-5 font-bold text-void transition hover:-translate-y-0.5"
            >
              Make a commitment
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex h-12 items-center justify-center gap-2 border border-bone/20 bg-bone/[0.04] px-5 font-bold text-bone transition hover:border-acid/70 hover:text-acid"
            >
              See how it works
              <ArrowDown className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <CommitmentPreview />
      </section>

      <HowItWorks />
      <WitnessCase />
      <LiveStatsStrip />
      <FinalCta />

      <footer className="border-t border-bone/12">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-6 text-sm text-bone/55 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>Ken runs on Monad. The contract decides; the witness answers.</p>
          <div className="flex gap-4">
            <Link href="/dashboard" className="hover:text-acid">
              Dashboard
            </Link>
            <Link href="/pool" className="hover:text-acid">
              Pool
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

