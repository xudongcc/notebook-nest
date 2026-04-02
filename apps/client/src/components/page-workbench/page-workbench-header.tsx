import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type PageWorkbenchHeaderProps = {
  pageTitle: string;
};

export function PageWorkbenchHeader({ pageTitle }: PageWorkbenchHeaderProps) {
  return (
    <header className="border-foreground/10 border-b py-2">
      <div className="flex h-10 items-center gap-3 px-1">
        <Link
          href="/pages"
          className="text-muted-foreground hover:bg-background/70 hover:text-foreground inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors"
          aria-label="Back to pages"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <h1 className="font-heading text-foreground min-w-0 truncate text-xl font-semibold tracking-tight">
          {pageTitle}
        </h1>
      </div>
    </header>
  );
}
