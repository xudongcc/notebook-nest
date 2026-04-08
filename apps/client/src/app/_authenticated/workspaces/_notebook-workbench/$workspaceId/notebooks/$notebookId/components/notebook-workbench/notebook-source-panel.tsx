import { useQuery } from "@apollo/client/react";
import { FileStack, Globe, Loader2, Plus } from "lucide-react";
import { NotebookPanelShell } from "./notebook-panel-shell";
import { ScrollArea } from "@/components/ui/scroll-area";
import { graphql } from "@/gql";

const GET_NOTEBOOK_SOURCES = graphql(`
  query getNotebookSources($notebookId: ID!) {
    notebook(id: $notebookId) {
      id
      sources(first: 100) {
        edges {
          node {
            id
            url
            type
            status
          }
        }
      }
    }
  }
`);

type NotebookSourcePanelProps = {
  notebookId: string;
};

export function NotebookSourcePanel({ notebookId }: NotebookSourcePanelProps) {
  const { data, loading, error } = useQuery(GET_NOTEBOOK_SOURCES, {
    variables: { notebookId },
  });

  const sources = data?.notebook?.sources.edges.map((edge) => edge.node) || [];

  return (
    <NotebookPanelShell label="Source" className="h-full">
      <ScrollArea className="min-h-0 flex-1">
        <div className="flex min-h-full flex-col gap-3 p-4">
          <button
            type="button"
            className="border-foreground/15 text-muted-foreground hover:bg-muted/50 cursor-pointer inline-flex items-center justify-center gap-2 rounded-full border border-dashed px-4 py-2 text-sm font-medium transition-colors"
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
            {loading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="text-muted-foreground size-5 animate-spin" />
              </div>
            ) : error ? (
              <div className="text-destructive text-sm text-center py-4">
                Failed to load sources.
              </div>
            ) : sources.length === 0 ? (
              <div className="border-foreground/10 text-muted-foreground mt-auto rounded-xl border border-dashed px-3 py-3 text-xs leading-5">
                No sources yet.
              </div>
            ) : (
              sources.map((source) => (
                <div key={source.id} className="border-foreground/10 rounded-xl border px-3 py-3">
                  <div className="flex items-center gap-2">
                    {source.type === "HTML" || source.type === "MARKDOWN" ? (
                      <Globe className="text-muted-foreground size-4" />
                    ) : (
                      <FileStack className="text-muted-foreground size-4" />
                    )}
                    <div className="min-w-0">
                      <p className="text-foreground truncate text-sm font-medium">
                        {source.url ? source.url : "Raw Document"}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {source.type} • {source.status}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </ScrollArea>
    </NotebookPanelShell>
  );
}
