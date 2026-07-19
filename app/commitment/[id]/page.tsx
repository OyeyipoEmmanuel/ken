import { CommitmentDetailPanel } from "@/components/commitment/CommitmentDetailPanel";

export default async function CommitmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="min-h-[calc(100svh-80px)] bg-void text-bone">
      <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
        <CommitmentDetailPanel id={id} />
      </div>
    </main>
  );
}
