"use client";

import {
  ParagraphPlugin,
  Plate,
  PlateContainer,
  PlateContent,
  usePlateEditor,
} from "platejs/react";
import { NotebookPanelShell } from "@/components/notebook-workbench/notebook-panel-shell";
import { ScrollArea } from "@/components/ui/scroll-area";

const initialValue = [
  {
    type: "p",
    children: [
      {
        text: "Landing page headline ideas, structure drafts, and copy experiments will eventually live in this editor.",
      },
    ],
  },
  {
    type: "p",
    children: [
      {
        text: "This is a Plate.js placeholder for now, so content is local to the current browser session and is not saved yet.",
      },
    ],
  },
];

export function NotebookEditorPanel() {
  const editor = usePlateEditor({
    plugins: [ParagraphPlugin],
    value: initialValue,
  });

  return (
    <NotebookPanelShell label="Editor" className="h-full">
      <ScrollArea className="min-h-0 flex-1">
        <div className="min-h-full p-4">
          <Plate editor={editor}>
            <PlateContainer className="border-foreground/10 bg-background min-h-full border">
              <PlateContent
                placeholder="Outline the page structure here..."
                className="text-foreground min-h-[calc(100vh-16rem)] px-4 py-4 text-sm leading-7 outline-none"
              />
            </PlateContainer>
          </Plate>
        </div>
      </ScrollArea>
    </NotebookPanelShell>
  );
}
