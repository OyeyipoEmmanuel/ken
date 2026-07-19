import { Banknote, Gavel, UserCheck } from "lucide-react";

const steps = [
  {
    title: "Stake",
    copy: "Lock MON behind the thing you said out loud.",
    icon: Banknote,
  },
  {
    title: "Witness",
    copy: "Your chosen person confirms or calls it onchain.",
    icon: UserCheck,
  },
  {
    title: "Settle",
    copy: "Success refunds you. Failure feeds the pool.",
    icon: Gavel,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-28 border-y border-bone/12 bg-[#141410]"
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase text-acid">How it works</p>
            <h2 className="mt-3 font-display text-4xl font-bold text-bone">
              Three moves. Real consequences.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-bone/62">
            Ken does not grade your ambition. It only moves money when the
            witness takes the action you agreed to.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <article
                key={step.title}
                className="group border border-bone/14 bg-void p-5 transition hover:border-acid/70"
              >
                <div className="flex h-12 w-12 items-center justify-center border border-acid/45 bg-acid/10 text-acid">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-6 font-display text-3xl font-bold text-bone">
                  {step.title}
                </h3>
                <p className="mt-3 text-base leading-7 text-bone/65">
                  {step.copy}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

