import type { MouseEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

// Demo links (Breadcrumb, Pagination, …) use href="#"; following them would
// reset the hash route, so the specimen frame swallows those clicks. Enter on a
// link fires the same click, so keyboard users are covered too; the frame itself
// is not a control, hence role="presentation" on the delegating div.
function preventHashNavigation(event: MouseEvent<HTMLDivElement>) {
  const link =
    event.target instanceof Element ? event.target.closest("a") : null;
  if (link?.getAttribute("href") === "#") event.preventDefault();
}

/** A sheet of drafting paper that a live component sits on. */
export function Specimen({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="app-surface"
      role="presentation"
      onClick={preventHashNavigation}
      className={cn(
        "flex min-h-44 min-w-0 items-center justify-center rounded-md border border-rule bg-graph p-6 sm:p-10",
        className,
      )}
    >
      {children}
    </div>
  );
}
