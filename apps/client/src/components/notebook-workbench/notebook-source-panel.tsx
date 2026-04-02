import { FileStack, Globe, Plus } from "lucide-react";
import { NotebookPanelShell } from "@/components/notebook-workbench/notebook-panel-shell";
import { ScrollArea } from "@/components/ui/scroll-area";

export function NotebookSourcePanel() {
  return (
    <NotebookPanelShell label="Source" className="h-full">
      <ScrollArea className="min-h-0 flex-1">
        <div className="flex min-h-full flex-col gap-3 p-4">
          <button
            type="button"
            disabled
            className="border-foreground/15 text-muted-foreground inline-flex items-center justify-center gap-2 rounded-full border border-dashed px-4 py-2 text-sm font-medium"
          >
            <Plus className="size-4" />
            Add source
          </button>

          <div className="border-foreground/10 bg-muted/20 rounded-xl border px-3 py-2">
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <Globe className="size-4" />
              Search or paste a URL
            </div>
          </div>

          <div className="grid gap-2">
            <div className="border-foreground/10 rounded-xl border px-3 py-3">
              <div className="flex items-center gap-2">
                <Globe className="text-muted-foreground size-4" />
                <div className="min-w-0">
                  <p className="text-foreground truncate text-sm font-medium">
                    Web
                  </p>
                  <p className="text-muted-foreground text-xs">
                    URLs and references
                  </p>
                </div>
              </div>
            </div>

            <div className="border-foreground/10 rounded-xl border px-3 py-3">
              <div className="flex items-center gap-2">
                <FileStack className="text-muted-foreground size-4" />
                <div className="min-w-0">
                  <p className="text-foreground truncate text-sm font-medium">
                    Files
                  </p>
                  <p className="text-muted-foreground text-xs">
                    PDFs and briefs
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-foreground/10 text-muted-foreground mt-auto rounded-xl border border-dashed px-3 py-3 text-xs leading-5">
            No sources yet.
          </div>
        </div>
      </ScrollArea>
    </NotebookPanelShell>
  );
}
