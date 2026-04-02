import { useQuery } from "@apollo/client/react";
import { createFileRoute } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { NotebookWorkbench } from "./components/notebook-workbench";
import { graphql } from "@/gql";

const GET_NOTEBOOK = graphql(`
  query getNotebook($id: ID!) {
    notebook(id: $id) {
      id
      title
      description
    }
  }
`);

export const Route = createFileRoute(
  "/_authenticated/workspaces/_notebook-workbench/$workspaceId/notebooks/$notebookId/",
)({
  component: NotebookDetailComponent,
  validateSearch: zodValidator(
    z.object({
      conversationId: z.coerce.string().optional(),
    }),
  ),
});

function NotebookDetailComponent() {
  const { notebookId } = Route.useParams();

  const { data, loading, error } = useQuery(GET_NOTEBOOK, {
    variables: { id: notebookId },
  });

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        Loading notebook...
      </div>
    );
  }

  if (error || !data?.notebook) {
    return (
      <div className="text-destructive flex h-screen w-full items-center justify-center">
        Notebook not found or failed to load.
      </div>
    );
  }

  return (
    <NotebookWorkbench
      notebookId={notebookId}
      notebookTitle={data.notebook.title}
    />
  );
}
