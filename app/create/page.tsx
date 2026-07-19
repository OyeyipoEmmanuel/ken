import { CreateForm } from "@/components/commitment/CreateForm";

export default function CreatePage() {
  return (
    <main className="min-h-[calc(100svh-80px)] bg-void text-bone">
      <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-acid">
            New commitment
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
            Stake the goal
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-bone/65">
            Put MON behind a specific outcome, pick the person who can verify it,
            and send the transaction. No success state appears here without a real
            receipt.
          </p>
        </div>
        <CreateForm />
      </div>
    </main>
  );
}
