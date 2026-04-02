import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  Link,
  createFileRoute,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import dayjs from "dayjs";
import { toast } from "sonner";
import { pick } from "lodash";
import { Page } from "@/components/fabric-ui/page";
import { DataTable } from "@/components/fabric-ui/data-table";
import { graphql } from "@/gql";
import { NotebookOrderField } from "@/gql/graphql";
import {
  OrderDirection,
  createConnectionSearchSchema,
  getNextPageSearch,
  getPreviousPageSearch,
} from "@/lib/connection-search";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const GET_NOTEBOOKS = graphql(`
  query getNotebooks(
    $after: String
    $before: String
    $first: Int
    $last: Int
    $query: String
  ) {
    notebooks(
      after: $after
      before: $before
      first: $first
      last: $last
      query: $query
    ) {
      edges {
        node {
          id
          title
          description
          createdAt
        }
      }
      pageInfo {
        endCursor
        hasNextPage
        hasPreviousPage
        startCursor
      }
    }
  }
`);

const CREATE_NOTEBOOK = graphql(`
  mutation createNotebook($input: CreateNotebookInput!) {
    createNotebook(input: $input) {
      id
      title
      description
      createdAt
    }
  }
`);

export const Route = createFileRoute(
  "/_authenticated/workspaces/$workspaceId/notebooks/",
)({
  component: NotebooksComponent,
  validateSearch: zodValidator(
    createConnectionSearchSchema({
      pageSize: 20,
      orderField: NotebookOrderField,
      defaultOrderField: NotebookOrderField.CREATED_AT,
      defaultOrderDirection: OrderDirection.DESC,
    }),
  ),
});

function NotebooksComponent() {
  const search = Route.useSearch();
  const { workspaceId } = Route.useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const { data, refetch } = useQuery(GET_NOTEBOOKS, {
    variables: {
      ...pick(search, ["after", "before", "first", "last"]),
      query: search?.query ?? "",
    },
  });

  const [createNotebook, { loading: createLoading }] = useMutation(
    CREATE_NOTEBOOK,
    {
      onCompleted: () => {
        setCreateOpen(false);
        setNewTitle("");
        setNewDescription("");
        refetch();
        toast.success("Notebook created successfully");
      },
      onError: (error) => {
        toast.error(error.message);
      },
    },
  );

  const notebooks = data?.notebooks?.edges?.map((edge) => edge.node) ?? [];
  const pageInfo = data?.notebooks?.pageInfo;

  return (
    <Page
      title="Notebooks"
      description="Manage your notebooks in this workspace"
      primaryAction={{
        label: "Create Notebook",
        onClick: () => setCreateOpen(true),
      }}
    >
      <DataTable
        columns={[
          {
            accessorKey: "title",
            header: "Title",
            cell: ({ row }) => (
              <Link
                to="/workspaces/$workspaceId/notebooks/$notebookId"
                params={{ workspaceId, notebookId: row.original.id }}
                className="text-primary hover:text-primary/80 font-medium transition-colors hover:underline"
              >
                {row.original.title}
              </Link>
            ),
          },
          {
            accessorKey: "description",
            header: "Description",
            cell: ({ row }) => (
              <span className="text-muted-foreground">
                {row.original.description || "-"}
              </span>
            ),
          },
          {
            accessorKey: "createdAt",
            header: "Created At",
            cell: ({ row }) =>
              dayjs(row.original.createdAt).format("YYYY-MM-DD HH:mm"),
          },
        ]}
        data={notebooks}
        pagination={{
          hasPreviousPage: pageInfo?.hasPreviousPage,
          hasNextPage: pageInfo?.hasNextPage,
          onPreviousPage: () => {
            navigate({
              to: location.pathname,
              search: getPreviousPageSearch(search, pageInfo),
            });
          },
          onNextPage: () => {
            navigate({
              to: location.pathname,
              search: getNextPageSearch(search, pageInfo),
            });
          },
        }}
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Notebook</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Enter notebook title"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Input
                id="description"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Optional description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateOpen(false)}
              disabled={createLoading}
            >
              Cancel
            </Button>
            <Button
              disabled={!newTitle || createLoading}
              onClick={() =>
                createNotebook({
                  variables: {
                    input: {
                      title: newTitle,
                      description: newDescription || undefined,
                    },
                  },
                })
              }
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Page>
  );
}
