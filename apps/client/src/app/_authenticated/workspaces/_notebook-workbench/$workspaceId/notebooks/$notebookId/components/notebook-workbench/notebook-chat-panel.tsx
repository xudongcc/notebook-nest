"use client";

import { Fragment, useEffect, useState } from "react";
import { DefaultChatTransport } from "ai";
import { useChat } from "@ai-sdk/react";
import { PaperclipIcon, PlusIcon } from "lucide-react";
import { useMutation, useQuery } from "@apollo/client/react";
import { Route } from "../../page";
import type { ToolUIPart } from "ai";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { graphql } from "@/gql";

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

type NotebookChatPanelProps = {
  notebookId: string;
};

const GET_CONVERSATIONS = graphql(`
  query getConversationsForChatPanel($notebookId: ID!) {
    notebook(id: $notebookId) {
      id
      conversations(first: 50) {
        edges {
          node {
            id
            title
          }
        }
      }
    }
  }
`);

const CREATE_CONVERSATION = graphql(`
  mutation createConversationForChatPanel($input: CreateConversationInput!) {
    createConversation(input: $input) {
      id
      title
    }
  }
`);

export function NotebookChatPanel({ notebookId }: NotebookChatPanelProps) {
  const search = Route.useSearch();
  const { workspaceId } = Route.useParams();
  const navigate = Route.useNavigate();
  const conversationId = search?.conversationId;

  const api = conversationId
    ? `/api/conversations/${conversationId}`
    : undefined;

  const {
    data: conversationData,
    loading: loadingConversations,
    refetch: refetchConversations,
  } = useQuery(GET_CONVERSATIONS, {
    variables: { notebookId },
    fetchPolicy: "network-only",
  });

  const [createConversationMutation, { loading: creating }] =
    useMutation(CREATE_CONVERSATION);

  const [input, setInput] = useState("");
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);
  const { messages, setMessages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: api ?? "/api/conversations/_noop",
      credentials: "include",
      headers: {
        "x-workspace-id": workspaceId,
      },
    }),
  });

  useEffect(() => {
    let cancelled = false;

    const fetchMessages = async () => {
      if (!conversationId) {
        setIsLoadingMessages(false);
        setMessages([]);
        return;
      }

      setIsLoadingMessages(true);
      setMessages([]);

      const response = await fetch(api!, {
        credentials: "include",
        headers: {
          "x-workspace-id": workspaceId,
        },
      });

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
  }, [api, setMessages, conversationId]);

  useEffect(() => {
    if (!loadingConversations && conversationData && !conversationId) {
      const edges = conversationData?.notebook?.conversations?.edges || [];
      if (edges.length > 0) {
        // Default to the last one (first in the list assuming DESC sort, or just edges[0])
        navigate({
          search: (prev) => ({
            ...prev,
            conversationId: edges[0].node.id,
          }),
          replace: true,
        });
      }
    }
  }, [loadingConversations, conversationData, conversationId, navigate]);

  const handleCreateNew = async () => {
    try {
      const res = await createConversationMutation({
        variables: { input: { notebookId, title: "New Conversation" } },
      });
      if (res.data?.createConversation?.id) {
        await refetchConversations();
        navigate({
          search: (prev) => ({
            ...prev,
            conversationId: res.data?.createConversation?.id,
          }),
        });
      }
    } catch (err) {
      console.error("Failed to create conversation", err);
    }
  };

  const handleSubmit = () => {
    if (!input.trim()) {
      return;
    }

    sendMessage({ text: input });
    setInput("");
  };

  return (
    <div className="relative size-full min-h-0 flex-1">
      <div className="flex h-full min-h-0 flex-col">
        {/* Chat header area for conversation switching */}
        <div className="flex h-12 items-center justify-between gap-2 border-b">
          {!loadingConversations &&
          (conversationData?.notebook?.conversations?.edges?.length ?? 0) > 0 ? (
            <Select
              value={conversationId || ""}
              onValueChange={(val) => {
                if (val) {
                  navigate({
                    search: (prev) => ({
                      ...prev,
                      conversationId: val,
                    }),
                  });
                }
              }}
            >
              <SelectTrigger className="h-8 flex-1 border-none bg-transparent shadow-none focus:ring-0">
                <SelectValue placeholder="Select conversation" />
              </SelectTrigger>
              <SelectContent>
                {conversationData?.notebook?.conversations?.edges?.map((edge) => (
                  <SelectItem key={edge.node.id} value={edge.node.id}>
                    {edge.node.title || "New Conversation"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div className="flex-1 pl-3 text-sm font-medium">Chat</div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCreateNew}
            disabled={creating}
          >
            <PlusIcon className="size-4" />
          </Button>
        </div>

        <Conversation className="h-full min-h-0">
          <ConversationContent>
            {!conversationId && !loadingConversations ? (
              <div className="text-muted-foreground flex h-full flex-col items-center justify-center p-6 text-center text-sm">
                <p>No conversations yet.</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={handleCreateNew}
                  disabled={creating}
                >
                  Start a new conversation
                </Button>
              </div>
            ) : null}

            {conversationId && isLoadingMessages && messages.length === 0 ? (
              <div className="text-muted-foreground flex min-h-full flex-col items-center justify-center gap-3 p-6 text-sm">
                <Spinner className="size-5" />
                <p>Loading messages...</p>
              </div>
            ) : null}

            {conversationId && !isLoadingMessages && messages.length === 0 ? (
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
                disabled={
                  !conversationId || isLoadingMessages || status !== "ready"
                }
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
