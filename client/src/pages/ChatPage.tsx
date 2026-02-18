import { useState, useEffect, useRef, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import {
  MessageCircle, Send, Loader2, ArrowLeft, User, Clock, FileText,
  Search, Inbox, ChevronRight,
} from "lucide-react";
import { useLocation, useParams } from "wouter";
import { toast } from "sonner";

export default function ChatPage() {
  const { language } = useI18n();
  const isTh = language === "th";
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const params = useParams<{ conversationKey?: string }>();
  const conversationKey = params.conversationKey ? decodeURIComponent(params.conversationKey) : null;

  if (!user) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (conversationKey) {
    return <ChatConversation conversationKey={conversationKey} userId={user.id} userName={user.name || ""} userRole={(user as any).role || "citizen"} isTh={isTh} setLocation={setLocation} />;
  }

  return <ConversationList userId={user.id} isTh={isTh} setLocation={setLocation} />;
}

function ConversationList({ userId, isTh, setLocation }: { userId: number; isTh: boolean; setLocation: (path: string) => void }) {
  const [search, setSearch] = useState("");
  const { data: conversations, isLoading } = trpc.chat.conversations.useQuery(undefined, {
    refetchInterval: 10000,
  });
  const { data: unreadCount } = trpc.chat.unreadCount.useQuery(undefined, {
    refetchInterval: 10000,
  });

  const filtered = useMemo(() => {
    if (!conversations) return [];
    if (!search) return conversations;
    const term = search.toLowerCase();
    return conversations.filter((c: any) =>
      (c.conversationKey || "").toLowerCase().includes(term) ||
      (c.lastMessage || "").toLowerCase().includes(term)
    );
  }, [conversations, search]);

  const isOfficer = window.location.pathname.startsWith("/officer");
  const basePath = isOfficer ? "/officer/chat" : "/chat";

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <MessageCircle className="h-6 w-6 text-green-600" />
            {isTh ? "ข้อความ" : "Messages"}
          </h1>
          {unreadCount && unreadCount > 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              {isTh ? `${unreadCount} ข้อความที่ยังไม่อ่าน` : `${unreadCount} unread messages`}
            </p>
          )}
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder={isTh ? "ค้นหาข้อความ..." : "Search messages..."}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-green-600" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Inbox className="h-12 w-12 mb-3 opacity-40" />
            <p className="text-sm">{isTh ? "ยังไม่มีข้อความ" : "No messages yet"}</p>
            <p className="text-xs mt-1">{isTh ? "ข้อความจะปรากฏเมื่อมีการสนทนาเกี่ยวกับคำขอ" : "Messages will appear when conversations start about applications"}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((conv: any) => {
            const appId = conv.applicationId;
            const key = conv.conversationKey;
            const unread = Number(conv.unreadCount || 0);
            return (
              <Card
                key={key}
                className={`cursor-pointer hover:bg-accent/50 transition-colors ${unread > 0 ? "border-green-300 dark:border-green-700" : ""}`}
                onClick={() => setLocation(`${basePath}/${encodeURIComponent(key)}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white shrink-0">
                        {appId ? <FileText className="h-5 w-5" /> : <User className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm truncate">
                            {appId ? `${isTh ? "คำขอ" : "Application"} #${appId}` : key}
                          </p>
                          {unread > 0 && (
                            <Badge className="bg-green-600 text-white text-[10px] px-1.5 py-0">{unread}</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {conv.lastMessage || (isTh ? "ไม่มีข้อความ" : "No messages")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {conv.lastMessageAt && (
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(conv.lastMessageAt).toLocaleDateString(isTh ? "th-TH" : "en-US", { month: "short", day: "numeric" })}
                        </span>
                      )}
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ChatConversation({ conversationKey, userId, userName, userRole, isTh, setLocation }: {
  conversationKey: string; userId: number; userName: string; userRole: string; isTh: boolean; setLocation: (path: string) => void;
}) {
  const [message, setMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const isOfficer = window.location.pathname.startsWith("/officer");
  const basePath = isOfficer ? "/officer/chat" : "/chat";

  const { data: msgs, isLoading, refetch } = trpc.chat.messages.useQuery(
    { conversationKey, limit: 100 },
    { refetchInterval: 5000 }
  );
  const { data: participants } = trpc.chat.participants.useQuery({ conversationKey });

  const sendMutation = trpc.chat.send.useMutation({
    onSuccess: () => {
      setMessage("");
      refetch();
    },
    onError: (err) => toast.error(isTh ? "ส่งข้อความไม่สำเร็จ" : "Failed to send", { description: err.message }),
  });

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [msgs]);

  // Extract applicationId from conversationKey
  const appIdMatch = conversationKey.match(/^app-(\d+)/);
  const applicationId = appIdMatch ? parseInt(appIdMatch[1]) : undefined;

  const handleSend = () => {
    if (!message.trim()) return;
    // Find receiver (the other participant)
    const otherParticipant = participants?.find((p: any) => p.userId !== userId);
    sendMutation.mutate({
      conversationKey,
      applicationId,
      receiverId: otherParticipant?.userId,
      content: message.trim(),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Reverse messages for display (newest first from API)
  const displayMessages = useMemo(() => {
    return [...(msgs || [])].reverse();
  }, [msgs]);

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-12rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b mb-4">
        <Button variant="ghost" size="sm" onClick={() => setLocation(basePath)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-foreground truncate">
            {applicationId ? `${isTh ? "คำขอ" : "Application"} #${applicationId}` : conversationKey}
          </h2>
          {participants && participants.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {participants.map((p: any) => p.name || `User #${p.userId}`).join(", ")}
            </p>
          )}
        </div>
        {applicationId && (
          <Button variant="outline" size="sm" onClick={() => setLocation(isOfficer ? `/officer/application/${applicationId}` : `/application/${applicationId}`)}>
            <FileText className="h-4 w-4 mr-1" />
            {isTh ? "ดูคำขอ" : "View App"}
          </Button>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 pr-2 mb-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-green-600" />
          </div>
        ) : displayMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <MessageCircle className="h-10 w-10 mb-3 opacity-40" />
            <p className="text-sm">{isTh ? "เริ่มสนทนา" : "Start a conversation"}</p>
          </div>
        ) : (
          displayMessages.map((msg: any) => {
            const isMe = msg.senderId === userId;
            return (
              <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] ${isMe ? "order-2" : ""}`}>
                  {!isMe && (
                    <p className="text-[10px] text-muted-foreground mb-0.5 ml-1">
                      {msg.senderName || `User #${msg.senderId}`}
                      {msg.senderRole && (
                        <Badge variant="outline" className="ml-1 text-[8px] py-0 px-1">{msg.senderRole}</Badge>
                      )}
                    </p>
                  )}
                  <div className={`rounded-2xl px-4 py-2 ${
                    isMe
                      ? "bg-green-600 text-white rounded-br-md"
                      : "bg-muted text-foreground rounded-bl-md"
                  }`}>
                    {msg.messageType === "file" && msg.fileUrl ? (
                      <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 underline">
                        <FileText className="h-4 w-4" />
                        {msg.fileName || isTh ? "ดาวน์โหลดไฟล์" : "Download file"}
                      </a>
                    ) : (
                      <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                    )}
                  </div>
                  <p className={`text-[10px] text-muted-foreground mt-0.5 ${isMe ? "text-right mr-1" : "ml-1"}`}>
                    {new Date(msg.createdAt).toLocaleTimeString(isTh ? "th-TH" : "en-US", { hour: "2-digit", minute: "2-digit" })}
                    {isMe && msg.readAt && <span className="ml-1 text-green-600">✓</span>}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input */}
      <div className="border-t pt-3">
        <div className="flex items-end gap-2">
          <Textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isTh ? "พิมพ์ข้อความ... (Enter เพื่อส่ง)" : "Type a message... (Enter to send)"}
            className="resize-none min-h-[44px] max-h-[120px]"
            rows={1}
          />
          <Button
            onClick={handleSend}
            disabled={!message.trim() || sendMutation.isPending}
            className="shrink-0 bg-green-600 hover:bg-green-700"
          >
            {sendMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
