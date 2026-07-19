"use client";

import { CheckCircle2, XCircle } from "lucide-react";

export function WitnessActions({ id }: { id: string }) {
  return (
    <section className="mt-6 border-2 border-ink bg-white p-5">
      <p className="text-sm font-semibold text-ink/70">
        Witness actions for commitment #{id} will be enabled after contract
        reads are wired.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button className="inline-flex h-11 items-center justify-center gap-2 border-2 border-ink bg-moss px-4 font-bold text-white opacity-60" disabled>
          <CheckCircle2 className="h-4 w-4" />
          Confirm they did it
        </button>
        <button className="inline-flex h-11 items-center justify-center gap-2 border-2 border-ink bg-white px-4 font-bold text-ink opacity-60" disabled>
          <XCircle className="h-4 w-4" />
          They did not do it
        </button>
      </div>
    </section>
  );
}

