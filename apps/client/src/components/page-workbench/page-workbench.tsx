import { PageChatPanel } from "@/components/page-workbench/page-chat-panel";
import { PageEditorPanel } from "@/components/page-workbench/page-editor-panel";
import { PageSourcePanel } from "@/components/page-workbench/page-source-panel";
import { PageWorkbenchHeader } from "@/components/page-workbench/page-workbench-header";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

type PageWorkbenchProps = {
  productId: string;
  pageTitle: string;
};

export function PageWorkbench({ productId, pageTitle }: PageWorkbenchProps) {
  return (
    <main className="bg-background h-screen min-w-7xl overflow-hidden">
      <div className="grid h-full grid-rows-[auto_minmax(0,1fr)]">
        <PageWorkbenchHeader pageTitle={pageTitle} />

        <ResizablePanelGroup orientation="horizontal" className="min-h-0">
          <ResizablePanel defaultSize="25%" minSize="320px">
            <PageSourcePanel />
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize="50%">
            <PageEditorPanel />
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize="25%" minSize="320px">
            <PageChatPanel productId={productId} />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </main>
  );
}
