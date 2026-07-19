import { Clock3, Copy, UserCheck } from "lucide-react";

export function CommitmentPreview() {
  return (
    <aside
      aria-label="Sample commitment interface"
      className="relative border border-bone/18 bg-[#171713] p-4 shadow-low"
    >
      <div className="absolute -right-3 -top-3 hidden border border-acid bg-acid px-3 py-1 font-display text-xs font-bold uppercase text-void sm:block">
        Sample UI
      </div>
      <div className="border border-bone/12 bg-void p-4">
        <div className="flex items-center justify-between gap-3 border-b border-bone/10 pb-4">
          <div>
            <p className="text-xs font-bold uppercase text-ash">Commitment</p>
            <h2 className="mt-1 font-display text-2xl font-bold leading-tight text-bone">
              Ship the client milestone
            </h2>
          </div>
          <span className="border border-acid/60 bg-acid/10 px-3 py-1 text-xs font-bold uppercase text-acid">
            Pending
          </span>
        </div>

        <div className="grid gap-3 py-4 text-sm sm:grid-cols-2">
          <div className="border border-bone/10 bg-bone/[0.03] p-3">
            <p className="text-ash">Staked</p>
            <p className="mt-1 font-display text-xl font-bold text-bone">
              5 MON
            </p>
          </div>
          <div className="border border-bone/10 bg-bone/[0.03] p-3">
            <p className="text-ash">Deadline</p>
            <p className="mt-1 flex items-center gap-2 font-display text-xl font-bold text-acid">
              <Clock3 className="h-4 w-4" />
              3d 14h
            </p>
          </div>
        </div>

        <div className="border-t border-bone/10 pt-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xs font-bold uppercase text-ash">
                <UserCheck className="h-4 w-4 text-acid" />
                Witness
              </p>
              <p className="mt-1 truncate font-mono text-sm text-bone">
                0x71C4...9Af2
              </p>
            </div>
            <button
              type="button"
              className="flex h-10 w-10 shrink-0 items-center justify-center border border-bone/20 text-bone/70"
              aria-label="Copy witness link"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

