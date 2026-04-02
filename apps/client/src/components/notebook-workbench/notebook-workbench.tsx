import { NotebookChatPanel } from "@/components/notebook-workbench/notebook-chat-panel";
import { NotebookEditorPanel } from "@/components/notebook-workbench/notebook-editor-panel";
import { NotebookSourcePanel } from "@/components/notebook-workbench/notebook-source-panel";
import { NotebookWorkbenchHeader } from "@/components/notebook-workbench/notebook-workbench-header";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

type NotebookWorkbenchProps = {
  notebookId: string;
  notebookTitle: string;
};

export function NotebookWorkbench({
  notebookId,
  notebookTitle,
}: NotebookWorkbenchProps) {
  return (
    <main className="bg-background h-screen min-w-7xl overflow-hidden">
      <div className="grid h-full grid-rows-[auto_minmax(0,1fr)]">
        <NotebookWorkbenchHeader notebookTitle={notebookTitle} />

        <ResizablePanelGroup orientation="horizontal" className="min-h-0">
          <ResizablePanel defaultSize="25%" minSize="320px">
            <NotebookSourcePanel />
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize="50%">
            <NotebookEditorPanel />
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize="25%" minSize="320px">
            <NotebookChatPanel notebookId={notebookId} />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </main>
  );
}
