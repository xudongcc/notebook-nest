"use client";

import { Fragment, useEffect, useState } from "react";
import { DefaultChatTransport, ToolUIPart } from "ai";
import { useChat } from "@ai-sdk/react";
import {
  PromptInput,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolInput,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { Spinner } from "@/components/ui/spinner";
import { PaperclipIcon } from "lucide-react";

type PageChatPanelProps = {
  productId: string;
};

export function PageChatPanel({ productId }: PageChatPanelProps) {
  const api = `/api/pages/${productId}/chat`;
  const [input, setInput] = useState("");
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);
  const { messages, setMessages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api,
    }),
  });

  useEffect(() => {
    let cancelled = false;

    const fetchMessages = async () => {
      setIsLoadingMessages(true);
      setMessages([]);

      const response = await fetch(api, { cache: "no-store" });

      if (!response.ok) {
        if (response.status === 404 && !cancelled) {
          setMessages([]);
          return;
        }

        throw new Error(`Failed to load chat history from ${api}`);
      }

      const data = await response.json();

      if (!cancelled) {
        setMessages(Array.isArray(data) ? data : []);
      }
    };

    fetchMessages()
      .catch((error) => {
        console.error(error);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingMessages(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [api, setMessages]);

  const handleSubmit = async () => {
    if (!input.trim()) {
      return;
    }

    sendMessage({ text: input });
    setInput("");
  };

  return (
    <div className="relative size-full min-h-0 flex-1">
      <div className="flex h-full min-h-0 flex-col">
        <Conversation className="h-full min-h-0">
          <ConversationContent>
            {isLoadingMessages && messages.length === 0 ? (
              <div className="text-muted-foreground flex min-h-full flex-col items-center justify-center gap-3 p-6 text-sm">
                <Spinner className="size-5" />
                <p>Loading messages...</p>
              </div>
            ) : null}

            {!isLoadingMessages && messages.length === 0 ? (
              <ConversationEmptyState />
            ) : null}

            {messages.map((message) => (
              <Fragment key={message.id}>
                {message.parts?.map((part, index) => (
                  <Fragment key={`${message.id}-${index}`}>
                    {(() => {
                      if (part.type === "text") {
                        return (
                          <Message from={message.role}>
                            <MessageContent>
                              <MessageResponse>{part.text}</MessageResponse>
                            </MessageContent>
                          </Message>
                        );
                      } else if (part.type?.startsWith("tool-")) {
                        const toolPart = part as ToolUIPart;

                        return (
                          <Tool>
                            <ToolHeader
                              type={toolPart.type}
                              state={toolPart.state}
                            />
                            <ToolContent>
                              <ToolInput input={toolPart.input} />
                              <ToolOutput
                                output={toolPart.output}
                                errorText={toolPart.errorText}
                              />
                            </ToolContent>
                          </Tool>
                        );
                      }

                      return null;
                    })()}
                  </Fragment>
                ))}
              </Fragment>
            ))}
            <ConversationScrollButton />
          </ConversationContent>
        </Conversation>

        <div className="p-4">
          <PromptInput onSubmit={handleSubmit}>
            <PromptInputBody>
              <PromptInputTextarea
                onChange={(event) => setInput(event.target.value)}
                value={input}
                disabled={isLoadingMessages || status !== "ready"}
              />
            </PromptInputBody>
            <PromptInputFooter>
              <PromptInputTools>
                <PromptInputButton>
                  <PaperclipIcon size={16} />
                </PromptInputButton>
              </PromptInputTools>
              <PromptInputSubmit status={status} />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </div>
    </div>
  );
}
