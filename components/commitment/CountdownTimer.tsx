"use client";

import { differenceInSeconds, formatDistanceStrict } from "date-fns";
import { useEffect, useMemo, useState } from "react";

export function CountdownTimer({ deadline }: { deadline: Date }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const remaining = useMemo(() => differenceInSeconds(deadline, now), [deadline, now]);
  const isOverdue = remaining <= 0;

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-ink/50">
        Deadline
      </p>
      <p className={`mt-1 font-display text-2xl font-bold ${isOverdue ? "text-ember" : "text-moss"}`}>
        {isOverdue ? "Overdue" : formatDistanceStrict(deadline, now)}
      </p>
    </div>
  );
}

