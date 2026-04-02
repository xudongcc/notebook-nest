import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type NotebookPanelShellProps = {
  label?: string;
  className?: string;
  children: ReactNode;
};

export function NotebookPanelShell({
  label,
  className,
  children,
}: NotebookPanelShellProps) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col overflow-hidden bg-transparent",
        className,
      )}
    >
      {label ? (
        <header className="border-foreground/10 flex h-12 items-center border-b px-4">
          <p className="text-muted-foreground text-[11px] font-semibold tracking-[0.24em] uppercase">
            {label}
          </p>
        </header>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  );
}
