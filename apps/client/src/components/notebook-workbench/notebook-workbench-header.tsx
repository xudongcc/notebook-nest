import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

type NotebookWorkbenchHeaderProps = {
  notebookTitle: string;
};

export function NotebookWorkbenchHeader({
  notebookTitle,
}: NotebookWorkbenchHeaderProps) {
  const { workspaceId } = useParams({ strict: false });
  return (
    <header className="border-foreground/10 border-b py-2">
      <div className="flex h-10 items-center gap-3 px-1">
        <Link
          to="/workspaces/$workspaceId/notebooks"
          params={{ workspaceId: workspaceId as string }}
          className="text-muted-foreground hover:bg-background/70 hover:text-foreground inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors"
          aria-label="Back to notebooks"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <h1 className="font-heading text-foreground min-w-0 truncate text-xl font-semibold tracking-tight">
          {notebookTitle}
        </h1>
      </div>
    </header>
  );
}
