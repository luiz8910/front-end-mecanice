import { useNavigate } from "react-router-dom";
import ConversationSidebar from "@/components/chat/ConversationSidebar";
import ChatHeader from "@/components/chat/ChatHeader";
import MessageList from "@/components/chat/MessageList";
import QuoteContextPanel from "@/components/chat/QuoteContextPanel";
import { useChat } from "@/hooks/useChat";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, GitCompareArrows, Inbox } from "lucide-react";

export default function ChatPage() {
  const navigate = useNavigate();
  const { vendor } = useAuth();
  const {
    conversationSections,
    activeConversation,
    activeConversationId,
    messages,
    contextData,
    isLoading,
    error,
    setActiveConversationId,
  } = useChat(vendor?.name || vendor?.store_name || "Vendedor atual");

  const headerTitle = activeConversation?.channelLabel ?? "Thread de cotação";
  const headerSubtitle = activeConversation?.subtitle ?? "Selecione uma cotação na lateral";
  const headerStatus = contextData?.statusLabel ?? "Sem status";

  return (
    <div className="h-full">
      <div className="overflow-hidden rounded-xl border bg-background shadow-sm">
        <div className="flex h-full min-h-[78vh] flex-col md:flex-row">
          <ConversationSidebar
            sections={conversationSections}
            activeConversationId={activeConversationId}
            onSelectConversation={setActiveConversationId}
            onPrimaryAction={() => navigate("/inbox")}
            primaryActionLabel="Inbox"
          />

          <div className="flex min-w-0 flex-1 flex-col">
            <ChatHeader
              title={headerTitle}
              subtitle={headerSubtitle}
              statusLabel={headerStatus}
              actionLabel={activeConversationId ? "Abrir cotação" : undefined}
              onAction={activeConversationId ? () => navigate(`/quotes/${activeConversationId}`) : undefined}
            />

            <MessageList messages={messages} isLoading={isLoading} error={error} />

            <div className="space-y-2 border-t bg-card p-2.5 md:p-3">
              <QuoteContextPanel contextData={contextData} />
              <Card>
                <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">Responder esta cotação</p>
                    <p className="text-xs text-muted-foreground">
                      A precificação e o envio da oferta acontecem no workspace da cotação, mantendo a thread ligada à inbox real.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" type="button" onClick={() => navigate("/inbox")}>
                      <Inbox className="mr-2 h-4 w-4" />
                      Ver inbox
                    </Button>
                    <Button
                      variant="outline"
                      type="button"
                      onClick={() => navigate(`/quotes/${activeConversationId}/compare`)}
                      disabled={!activeConversationId}
                    >
                      <GitCompareArrows className="mr-2 h-4 w-4" />
                      Comparar
                    </Button>
                    <Button
                      type="button"
                      onClick={() => navigate(`/quotes/${activeConversationId}`)}
                      disabled={!activeConversationId}
                    >
                      <ArrowRight className="mr-2 h-4 w-4" />
                      Abrir cotação
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
