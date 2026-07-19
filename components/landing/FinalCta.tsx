import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FinalCta() {
  return (
    <section className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center">
      <div>
        <p className="text-sm font-bold uppercase text-acid">No more free skips</p>
        <h2 className="mt-3 max-w-3xl font-display text-4xl font-bold leading-tight text-bone sm:text-5xl">
          Make the promise expensive enough to respect.
        </h2>
      </div>
      <Link
        href="/create"
        className="inline-flex h-12 items-center justify-center gap-2 border border-acid bg-acid px-5 font-bold text-void transition hover:-translate-y-0.5"
      >
        Make a commitment
        <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}

