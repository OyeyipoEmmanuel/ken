import { Check, X } from "lucide-react";

export function WitnessCase() {
  return (
    <section className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
      <div>
        <p className="text-sm font-bold uppercase text-acid">
          Why a witness, not an app?
        </p>
        <h2 className="mt-3 font-display text-4xl font-bold leading-tight text-bone sm:text-5xl">
          Self-reporting is a loophole wearing a checkbox.
        </h2>
        <p className="mt-5 max-w-xl text-lg leading-8 text-bone/68">
          The useful pressure comes from a second wallet. You name the person
          who can verify the work, and the contract waits for their answer.
          Your guilt is not the enforcement layer anymore.
        </p>
      </div>

      <div className="border border-bone/14 bg-[#171713] p-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="border border-scar/30 bg-scar/10 p-5">
            <X className="h-5 w-5 text-scar" />
            <h3 className="mt-4 font-display text-2xl font-bold text-bone">
              Habit tracker
            </h3>
            <p className="mt-3 text-sm leading-6 text-bone/62">
              You miss the deadline, tap nothing, and the app shrugs.
            </p>
          </article>
          <article className="border border-acid/35 bg-acid/10 p-5">
            <Check className="h-5 w-5 text-acid" />
            <h3 className="mt-4 font-display text-2xl font-bold text-bone">
              Ken
            </h3>
            <p className="mt-3 text-sm leading-6 text-bone/70">
              The witness confirms, rejects, or the timeout settles funds.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

