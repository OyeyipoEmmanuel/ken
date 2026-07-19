import type { CommitmentStatus } from "@/lib/types";

const statusClasses: Record<CommitmentStatus, string> = {
  Pending: "bg-amber-100 text-amber-900 border-amber-900",
  Confirmed: "bg-emerald-100 text-emerald-900 border-emerald-900",
  Failed: "bg-red-100 text-red-900 border-red-900",
};

export function StatusBadge({ status }: { status: CommitmentStatus }) {
  return (
    <span className={`inline-flex h-9 items-center border px-3 text-sm font-bold ${statusClasses[status]}`}>
      {status}
    </span>
  );
}

