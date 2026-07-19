import Link from "next/link";
import { CircleDashed } from "lucide-react";

type EmptyStateProps = {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
};

export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
}: EmptyStateProps) {
  return (
    <section className="border-2 border-dashed border-ink bg-paper p-6">
      <CircleDashed className="h-8 w-8 text-ember" />
      <h2 className="mt-5 font-display text-2xl font-bold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-ink/70">{description}</p>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="mt-5 inline-flex h-11 items-center border-2 border-ink bg-ember px-4 font-bold text-ink shadow-hard"
        >
          {actionLabel}
        </Link>
      ) : null}
    </section>
  );
}

