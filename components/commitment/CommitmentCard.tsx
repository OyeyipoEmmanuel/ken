import { CountdownTimer } from "@/components/commitment/CountdownTimer";
import { StatusBadge } from "@/components/commitment/StatusBadge";

type CommitmentCardProps = {
  id: string;
  variant: "creator" | "witness";
};

export function CommitmentCard({ id, variant }: CommitmentCardProps) {
  return (
    <section className="border-2 border-ink bg-paper p-6 shadow-hard">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-ember">
            Commitment #{id}
          </p>
          <h1 className="text-4xl font-bold text-black">
            Onchain details pending
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-ink/70">
            This {variant} view is scaffolded. The next pass will wire it to
            the deployed Ken contract through `lib/contract.ts`.
          </p>
        </div>
        <StatusBadge status="Pending" />
      </div>
      <div className="mt-6 border border-line bg-white p-4">
        <CountdownTimer deadline={new Date(Date.now() + 86400000)} />
      </div>
    </section>
  );
}

