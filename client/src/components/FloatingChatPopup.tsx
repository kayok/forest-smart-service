import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  MessageCircle, Send, Loader2, ArrowLeft, User, FileText,
  Search, Inbox, ChevronRight, Paperclip, Image, Download, X,
  Minimize2, Maximize2, ExternalLink, Bot, Users, HelpCircle,
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { compressImage, isCompressibleImage, formatFileSize } from "@/lib/imageCompression";

type PopupView = "tabs" | "list" | "conversation" | "faqBot";

type BotMessage = {
  id: string;
  role: "user" | "bot";
  content: string;
  source?: "faq" | "llm";
};

export default function FloatingChatPopup({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { language } = useI18n();
  const isTh = language === "th";
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [view, setView] = useState<PopupView>("tabs");
  const [activeConversationKey, setActiveConversationKey] = useState<string | null>(null);
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    if (open) {
      setView("tabs");
      setActiveConversationKey(null);
    }
  }, [open]);

  if (!open || !user) return null;

  const openConversation = (key: string) => {
    setActiveConversationKey(key);
    setView("conversation");
  };

  const goBack = () => {
    if (view === "conversation" || view === "list" || view === "faqBot") {
      setView("tabs");
      setActiveConversationKey(null);
    }
  };

  const openFullPage = () => {
    if (activeConversationKey) {
      setLocation(`/chat/${encodeURIComponent(activeConversationKey)}`);
    } else {
      setLocation("/chat");
    }
    onClose();
  };

  const headerTitle = (() => {
    if (view === "conversation" && activeConversationKey) {
      const match = activeConversationKey.match(/^app-(\d+)/);
      return match ? `${isTh ? "คำขอ" : "App"} #${match[1]}` : activeConversationKey;
    }
    if (view === "faqBot") return isTh ? "ถามตอบอัตโนมัติ" : "FAQ Bot";
    if (view === "list") return isTh ? "ข้อความ" : "Messages";
    return isTh ? "ช่วยเหลือ" : "Help";
  })();

  return (
    <div
      className={`fixed z-[60] bg-background border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ${
        isMaximized
          ? "bottom-4 right-4 w-[min(600px,calc(100vw-2rem))] h-[min(700px,calc(100vh-2rem))]"
          : "bottom-20 right-6 w-[min(400px,calc(100vw-2rem))] h-[min(550px,calc(100vh-6rem))]"
      }`}
      style={{ boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {view !== "tabs" && (
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-white hover:bg-white/20" onClick={goBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <MessageCircle className="h-5 w-5 shrink-0" />
          <span className="font-semibold text-sm truncate">{headerTitle}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {view === "list" && (
            <Button
              variant="ghost" size="sm"
              className="h-7 w-7 p-0 text-white hover:bg-white/20"
              onClick={openFullPage}
              title={isTh ? "เปิดเต็มหน้า" : "Open full page"}
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            variant="ghost" size="sm"
            className="h-7 w-7 p-0 text-white hover:bg-white/20"
            onClick={() => setIsMaximized(!isMaximized)}
          >
            {isMaximized ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-white hover:bg-white/20" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-hidden">
        {view === "tabs" && (
          <PopupTabsView
            isTh={isTh}
            onSelectFaqBot={() => setView("faqBot")}
            onSelectMessages={() => setView("list")}
          />
        )}
        {view === "faqBot" && <FaqBotView isTh={isTh} language={language as "th" | "en"} />}
        {view === "list" && (
          <PopupConversationList userId={user.id} isTh={isTh} onSelect={openConversation} />
        )}
        {view === "conversation" && activeConversationKey && (
          <PopupChatConversation
            conversationKey={activeConversationKey}
            userId={user.id}
            userName={user.name || ""}
            userRole={(user as any).role || "citizen"}
            isTh={isTh}
          />
        )}
      </div>
    </div>
  );
}

/* ─── Tab Selection View ─── */
function PopupTabsView({
  isTh,
  onSelectFaqBot,
  onSelectMessages,
}: {
  isTh: boolean;
  onSelectFaqBot: () => void;
  onSelectMessages: () => void;
}) {
  const { data: unreadCount } = trpc.chat.unreadCount.useQuery(undefined, { refetchInterval: 5000 });

  return (
    <div className="flex flex-col h-full p-4 gap-3">
      <p className="text-sm text-muted-foreground text-center mb-2">
        {isTh ? "เลือกวิธีที่ต้องการ" : "Choose how we can help"}
      </p>

      {/* FAQ Bot Card */}
      <button
        onClick={onSelectFaqBot}
        className="flex items-start gap-3 p-4 rounded-xl border border-border hover:border-green-300 hover:bg-green-50/50 dark:hover:bg-green-900/10 transition-all text-left group"
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold text-sm text-foreground">
            {isTh ? "ถามตอบอัตโนมัติ (FAQ)" : "FAQ Bot"}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isTh
              ? "ตอบคำถามที่พบบ่อยทันที เช่น ขั้นตอน เอกสาร ค่าธรรมเนียม"
              : "Instant answers to common questions about processes, documents, fees"}
          </p>
          <Badge variant="secondary" className="mt-1.5 text-[10px]">
            {isTh ? "ตอบทันที 24/7" : "Instant 24/7"}
          </Badge>
        </div>
      </button>

      {/* Messages Card */}
      <button
        onClick={onSelectMessages}
        className="flex items-start gap-3 p-4 rounded-xl border border-border hover:border-green-300 hover:bg-green-50/50 dark:hover:bg-green-900/10 transition-all text-left group"
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform relative">
          <Users className="h-5 w-5" />
          {unreadCount && unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-0.5">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </div>
        <div>
          <p className="font-semibold text-sm text-foreground">
            {isTh ? "แชทกับเจ้าหน้าที่" : "Chat with Officer"}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isTh
              ? "สนทนากับเจ้าหน้าที่โดยตรงเกี่ยวกับคำขอของคุณ"
              : "Chat directly with officers about your applications"}
          </p>
          <Badge variant="outline" className="mt-1.5 text-[10px]">
            {isTh ? "เวลาทำการ จ.-ศ." : "Business hours Mon-Fri"}
          </Badge>
        </div>
      </button>
    </div>
  );
}

/* ─── FAQ Bot View ─── */
function FaqBotView({ isTh, language }: { isTh: boolean; language: "th" | "en" }) {
  const [messages, setMessages] = useState<BotMessage[]>([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const faqAnswerMutation = trpc.ai.faqAnswer.useMutation();
  const { data: suggestions } = trpc.ai.faqSuggestions.useQuery({ language });

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Add welcome message on first render
  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        role: "bot",
        content: isTh
          ? "สวัสดีค่ะ! 🌿 ฉันคือ **ป่าไม้ Bot** ผู้ช่วยตอบคำถามอัตโนมัติ\n\nคุณสามารถถามคำถามเกี่ยวกับบริการกรมป่าไม้ หรือเลือกจากคำถามที่พบบ่อยด้านล่างได้เลยค่ะ"
          : "Hello! 🌿 I'm **Forest Bot**, your automated FAQ assistant.\n\nYou can ask questions about Royal Forest Department services, or select from the common questions below.",
        source: "faq",
      },
    ]);
  }, [isTh]);

  const handleSend = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");

    const userMsg: BotMessage = { id: `u-${Date.now()}`, role: "user", content: msg };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const result = await faqAnswerMutation.mutateAsync({ message: msg, language });
      const botMsg: BotMessage = {
        id: `b-${Date.now()}`,
        role: "bot",
        content: result.content,
        source: result.source,
      };
      setMessages((prev) => [...prev, botMsg]);

      // If LLM was used, add a hint to contact officer
      if (result.source === "llm") {
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            {
              id: `hint-${Date.now()}`,
              role: "bot",
              content: isTh
                ? "💡 หากต้องการข้อมูลเพิ่มเติม สามารถกดปุ่ม ← ด้านบนแล้วเลือก \"แชทกับเจ้าหน้าที่\" เพื่อสนทนากับเจ้าหน้าที่โดยตรงได้ค่ะ"
                : "💡 For more specific information, press the ← button above and select \"Chat with Officer\" to talk directly with an officer.",
              source: "faq",
            },
          ]);
        }, 500);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "bot",
          content: isTh ? "ขออภัย เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง" : "Sorry, an error occurred. Please try again.",
        },
      ]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className="max-w-[85%]">
              {msg.role === "bot" && (
                <div className="flex items-center gap-1 mb-0.5 ml-0.5">
                  <Bot className="h-3 w-3 text-blue-500" />
                  <span className="text-[9px] text-muted-foreground font-medium">
                    {isTh ? "ป่าไม้ Bot" : "Forest Bot"}
                  </span>
                  {msg.source === "faq" && (
                    <Badge variant="secondary" className="text-[8px] px-1 py-0 h-3.5">FAQ</Badge>
                  )}
                  {msg.source === "llm" && (
                    <Badge variant="outline" className="text-[8px] px-1 py-0 h-3.5">AI</Badge>
                  )}
                </div>
              )}
              <div
                className={`rounded-xl px-3 py-2 text-xs ${
                  msg.role === "user"
                    ? "bg-green-600 text-white rounded-br-sm"
                    : "bg-muted text-foreground rounded-bl-sm"
                }`}
              >
                <div className="whitespace-pre-wrap break-words leading-relaxed" dangerouslySetInnerHTML={{
                  __html: msg.content
                    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                    .replace(/\n/g, "<br/>"),
                }} />
              </div>
            </div>
          </div>
        ))}

        {faqAnswerMutation.isPending && (
          <div className="flex justify-start">
            <div className="rounded-xl px-3 py-2 bg-muted text-muted-foreground rounded-bl-sm">
              <div className="flex items-center gap-1.5 text-[10px]">
                <Loader2 className="h-3 w-3 animate-spin" />
                {isTh ? "กำลังค้นหาคำตอบ..." : "Finding answer..."}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FAQ Suggestions with categories (shown when few messages) */}
      {messages.length <= 2 && suggestions && suggestions.length > 0 && (
        <FaqSuggestionsPanel
          isTh={isTh}
          language={language}
          suggestions={suggestions}
          onSelect={handleSend}
          disabled={faqAnswerMutation.isPending}
        />
      )}

      {/* Input */}
      <div className="border-t px-3 py-2 shrink-0">
        <div className="flex items-end gap-1.5">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isTh ? "พิมพ์คำถาม..." : "Type your question..."}
            className="resize-none min-h-[36px] max-h-[80px] text-sm py-2"
            rows={1}
            disabled={faqAnswerMutation.isPending}
          />
          <Button
            onClick={() => handleSend()}
            disabled={!input.trim() || faqAnswerMutation.isPending}
            size="sm"
            className="shrink-0 h-8 w-8 p-0 bg-green-600 hover:bg-green-700"
          >
            {faqAnswerMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ─── FAQ Suggestions Panel with Categories ─── */
function FaqSuggestionsPanel({
  isTh,
  language,
  suggestions,
  onSelect,
  disabled,
}: {
  isTh: boolean;
  language: "th" | "en";
  suggestions: { id: string; question: string; category: string }[];
  onSelect: (text: string) => void;
  disabled: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { data: categories } = trpc.ai.faqCategories.useQuery({ language });

  const filteredSuggestions = useMemo(() => {
    if (!selectedCategory) return suggestions.slice(0, 6);
    return suggestions.filter((s) => s.category === selectedCategory);
  }, [suggestions, selectedCategory]);

  return (
    <div className="border-t px-3 py-2 shrink-0 max-h-[200px] overflow-y-auto">
      <p className="text-[10px] text-muted-foreground mb-1.5 flex items-center gap-1">
        <HelpCircle className="h-3 w-3" />
        {isTh ? "คำถามที่พบบ่อย:" : "Common questions:"}
      </p>

      {/* Category chips */}
      {categories && categories.length > 0 && (
        <div className="flex gap-1 mb-1.5 overflow-x-auto pb-1 scrollbar-thin">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`text-[9px] px-2 py-0.5 rounded-full border whitespace-nowrap transition-colors ${
              !selectedCategory
                ? "bg-green-600 text-white border-green-600"
                : "border-border text-muted-foreground hover:border-green-300"
            }`}
          >
            {isTh ? "ทั้งหมด" : "All"}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id === selectedCategory ? null : cat.id)}
              className={`text-[9px] px-2 py-0.5 rounded-full border whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? "bg-green-600 text-white border-green-600"
                  : "border-border text-muted-foreground hover:border-green-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      )}

      {/* Suggestion buttons */}
      <div className="flex flex-wrap gap-1">
        {filteredSuggestions.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.question)}
            className="text-[10px] px-2 py-1 rounded-full border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors text-left"
            disabled={disabled}
          >
            {s.question}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── Conversation List ─── */
function PopupConversationList({
  userId,
  isTh,
  onSelect,
}: {
  userId: number;
  isTh: boolean;
  onSelect: (key: string) => void;
}) {
  const [search, setSearch] = useState("");
  const { data: conversations, isLoading } = trpc.chat.conversations.useQuery(undefined, {
    refetchInterval: 5000,
  });
  const { data: unreadCount } = trpc.chat.unreadCount.useQuery(undefined, {
    refetchInterval: 5000,
  });

  const filtered = useMemo(() => {
    if (!conversations) return [];
    if (!search) return conversations;
    const term = search.toLowerCase();
    return conversations.filter(
      (c: any) =>
        (c.conversationKey || "").toLowerCase().includes(term) ||
        (c.lastMessage || "").toLowerCase().includes(term) ||
        (c.senderName || "").toLowerCase().includes(term)
    );
  }, [conversations, search]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b shrink-0">
        {unreadCount && unreadCount > 0 && (
          <p className="text-xs text-muted-foreground mb-2">
            {isTh ? `${unreadCount} ข้อความที่ยังไม่อ่าน` : `${unreadCount} unread`}
          </p>
        )}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            className="pl-8 h-8 text-sm"
            placeholder={isTh ? "ค้นหา..." : "Search..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-green-600" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Inbox className="h-8 w-8 mb-2 opacity-40" />
            <p className="text-xs">{isTh ? "ยังไม่มีข้อความ" : "No messages yet"}</p>
          </div>
        ) : (
          <div className="divide-y">
            {filtered.map((conv: any) => {
              const appId = conv.applicationId;
              const key = conv.conversationKey;
              const unread = Number(conv.unreadCount || 0);
              return (
                <button
                  key={key}
                  className={`w-full text-left px-3 py-2.5 hover:bg-accent/50 transition-colors ${unread > 0 ? "bg-green-50/50 dark:bg-green-900/10" : ""}`}
                  onClick={() => onSelect(key)}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white shrink-0">
                      {appId ? <FileText className="h-4 w-4" /> : <User className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-xs truncate">
                          {appId ? `${isTh ? "คำขอ" : "App"} #${appId}` : key}
                        </span>
                        {unread > 0 && (
                          <Badge className="bg-green-600 text-white text-[9px] px-1 py-0 h-4">{unread}</Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                        {conv.lastMessage || (isTh ? "ไม่มีข้อความ" : "No messages")}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {conv.lastMessageAt && (
                        <span className="text-[9px] text-muted-foreground">
                          {new Date(conv.lastMessageAt).toLocaleDateString(isTh ? "th-TH" : "en-US", { month: "short", day: "numeric" })}
                        </span>
                      )}
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Chat Conversation ─── */
function PopupChatConversation({
  conversationKey,
  userId,
  userName,
  userRole,
  isTh,
}: {
  conversationKey: string;
  userId: number;
  userName: string;
  userRole: string;
  isTh: boolean;
}) {
  const [message, setMessage] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [prevMsgCount, setPrevMsgCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isAtBottomRef = useRef(true);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: msgs, isLoading, refetch } = trpc.chat.messages.useQuery(
    { conversationKey, limit: 50 },
    { refetchInterval: 3000 }
  );
  const { data: participants } = trpc.chat.participants.useQuery({ conversationKey });

  const heartbeatMutation = trpc.chat.heartbeat.useMutation();
  useEffect(() => {
    heartbeatMutation.mutate();
    const interval = setInterval(() => heartbeatMutation.mutate(), 30000);
    return () => clearInterval(interval);
  }, []);

  const participantIds = useMemo(() => {
    if (!participants) return [];
    return participants.map((p: any) => p.userId).filter((id: number) => id !== userId);
  }, [participants, userId]);
  const { data: onlineStatuses } = trpc.chat.onlineStatus.useQuery(
    { userIds: participantIds },
    { enabled: participantIds.length > 0, refetchInterval: 15000 }
  );

  const { data: typingUsers } = trpc.chat.getTyping.useQuery(
    { conversationKey },
    { refetchInterval: 2000 }
  );
  const setTypingMutation = trpc.chat.setTyping.useMutation();

  const sendMutation = trpc.chat.send.useMutation({
    onSuccess: () => {
      setMessage("");
      setPendingFile(null);
      setTypingMutation.mutate({ conversationKey, isTyping: false });
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
      refetch();
    },
    onError: (err) => toast.error(isTh ? "ส่งไม่สำเร็จ" : "Failed to send", { description: err.message }),
  });

  const uploadMutation = trpc.document.upload.useMutation();

  const handleTyping = useCallback(() => {
    setTypingMutation.mutate({ conversationKey, isTyping: true });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setTypingMutation.mutate({ conversationKey, isTyping: false });
      typingTimeoutRef.current = null;
    }, 4000);
  }, [conversationKey, setTypingMutation]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      setTypingMutation.mutate({ conversationKey, isTyping: false });
    };
  }, [conversationKey]);

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    isAtBottomRef.current = scrollHeight - scrollTop - clientHeight < 50;
  }, []);

  useEffect(() => {
    if (!msgs) return;
    const currentCount = msgs.length;
    if (currentCount > prevMsgCount && prevMsgCount > 0) {
      const latestMsg = msgs[0];
      if ((latestMsg && latestMsg.senderId === userId) || isAtBottomRef.current) {
        setTimeout(() => {
          if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }, 50);
      }
    } else if (prevMsgCount === 0 && currentCount > 0) {
      setTimeout(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }, 100);
    }
    setPrevMsgCount(currentCount);
  }, [msgs, userId, prevMsgCount]);

  const appIdMatch = conversationKey.match(/^app-(\d+)/);
  const applicationId = appIdMatch ? parseInt(appIdMatch[1]) : undefined;

  const handleSend = async () => {
    if (uploading) return;

    if (pendingFile) {
      setUploading(true);
      try {
        // Auto-compress images before upload
        let fileToUpload = pendingFile;
        if (isCompressibleImage(pendingFile)) {
          const result = await compressImage(pendingFile);
          if (result.compressed) {
            fileToUpload = result.file;
            toast.info(
              isTh ? "บีบอัดรูปภาพแล้ว" : "Image compressed",
              { description: `${formatFileSize(result.originalSize)} → ${formatFileSize(result.compressedSize)}` }
            );
          }
        }

        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(",")[1]);
          };
          reader.onerror = reject;
          reader.readAsDataURL(fileToUpload);
        });

        const uploadResult = await uploadMutation.mutateAsync({
          applicationId: applicationId || 0,
          documentType: "chat_attachment",
          fileName: fileToUpload.name,
          fileBase64: base64,
          mimeType: fileToUpload.type,
        });

        const otherParticipant = participants?.find((p: any) => p.userId !== userId);
        sendMutation.mutate({
          conversationKey,
          applicationId,
          receiverId: otherParticipant?.userId,
          content: message.trim() || pendingFile.name,
          messageType: "file",
          fileUrl: uploadResult.url,
          fileName: pendingFile.name,
        });
      } catch (err: any) {
        toast.error(isTh ? "อัปโหลดไม่สำเร็จ" : "Upload failed", { description: err.message });
      } finally {
        setUploading(false);
      }
      return;
    }

    if (!message.trim()) return;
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 16 * 1024 * 1024) {
      toast.error(isTh ? "ไฟล์ใหญ่เกินไป (สูงสุด 16MB)" : "File too large (max 16MB)");
      return;
    }
    setPendingFile(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const isImageFile = (url: string, name: string) => {
    const ext = (name || url || "").toLowerCase();
    return ext.match(/\.(jpg|jpeg|png|gif|webp|svg|bmp)$/);
  };

  const displayMessages = useMemo(() => [...(msgs || [])].reverse(), [msgs]);

  const typingText = useMemo(() => {
    if (!typingUsers || typingUsers.length === 0) return null;
    if (typingUsers.length === 1) {
      return `${typingUsers[0].userName} ${isTh ? "กำลังพิมพ์" : "is typing"}`;
    }
    return isTh ? "หลายคนกำลังพิมพ์" : "Several people are typing";
  }, [typingUsers, isTh]);

  return (
    <div className="flex flex-col h-full">
      {/* Online status bar */}
      {participants && participants.length > 0 && (
        <div className="px-3 py-1.5 border-b bg-muted/30 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            {participants.filter((p: any) => p.userId !== userId).map((p: any) => {
              const status = onlineStatuses?.find((s: any) => s.userId === p.userId);
              const isOnline = status?.isOnline ?? false;
              const lastSeen = status?.lastActiveAt ? new Date(status.lastActiveAt) : null;
              const lastSeenText = lastSeen
                ? (() => {
                    const diff = Math.floor((Date.now() - lastSeen.getTime()) / 60000);
                    if (diff < 1) return isTh ? "ออนไลน์" : "online";
                    if (diff < 60) return isTh ? `${diff} นาทีที่แล้ว` : `${diff}m ago`;
                    const hrs = Math.floor(diff / 60);
                    if (hrs < 24) return isTh ? `${hrs} ชม.ที่แล้ว` : `${hrs}h ago`;
                    return isTh ? "ไม่ออนไลน์" : "offline";
                  })()
                : "";
              return (
                <span key={p.userId} className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? "bg-green-500" : "bg-gray-300"}`} />
                  <span className="truncate max-w-[80px]">{p.name || `#${p.userId}`}</span>
                  {lastSeenText && <span className="opacity-70">{lastSeenText}</span>}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-green-600" />
          </div>
        ) : displayMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <MessageCircle className="h-8 w-8 mb-2 opacity-40" />
            <p className="text-xs">{isTh ? "เริ่มสนทนา" : "Start a conversation"}</p>
          </div>
        ) : (
          displayMessages.map((msg: any) => {
            const isMe = msg.senderId === userId;
            return (
              <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div className="max-w-[80%]">
                  {!isMe && (
                    <p className="text-[9px] text-muted-foreground mb-0.5 ml-1">
                      {msg.senderName || `#${msg.senderId}`}
                    </p>
                  )}
                  <div
                    className={`rounded-xl px-3 py-1.5 text-sm ${
                      isMe
                        ? "bg-green-600 text-white rounded-br-sm"
                        : "bg-muted text-foreground rounded-bl-sm"
                    }`}
                  >
                    {msg.messageType === "file" && msg.fileUrl ? (
                      <div className="space-y-1">
                        {isImageFile(msg.fileUrl, msg.fileName || "") ? (
                          <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer">
                            <img
                              src={msg.fileUrl}
                              alt={msg.fileName || "image"}
                              className="max-w-full max-h-32 rounded-lg cursor-pointer hover:opacity-90"
                              loading="lazy"
                            />
                          </a>
                        ) : (
                          <a
                            href={msg.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center gap-1.5 text-xs ${isMe ? "text-white" : "text-foreground"}`}
                          >
                            <FileText className="h-4 w-4 shrink-0" />
                            <span className="truncate">{msg.fileName || (isTh ? "ไฟล์" : "File")}</span>
                            <Download className="h-3 w-3 shrink-0" />
                          </a>
                        )}
                        {msg.content && msg.content !== msg.fileName && (
                          <p className="text-xs whitespace-pre-wrap break-words">{msg.content}</p>
                        )}
                      </div>
                    ) : msg.messageType === "system" ? (
                      <p className="text-[10px] italic opacity-80">{msg.content}</p>
                    ) : (
                      <p className="text-xs whitespace-pre-wrap break-words">{msg.content}</p>
                    )}
                  </div>
                  <p className={`text-[9px] text-muted-foreground mt-0.5 ${isMe ? "text-right mr-0.5" : "ml-0.5"}`}>
                    {new Date(msg.createdAt).toLocaleTimeString(isTh ? "th-TH" : "en-US", { hour: "2-digit", minute: "2-digit" })}
                    {isMe && msg.readAt && <span className="ml-0.5 text-green-600">✓✓</span>}
                    {isMe && !msg.readAt && <span className="ml-0.5 opacity-50">✓</span>}
                  </p>
                </div>
              </div>
            );
          })
        )}

        {typingText && (
          <div className="flex justify-start">
            <div className="rounded-xl px-3 py-1.5 bg-muted text-muted-foreground rounded-bl-sm">
              <p className="text-[10px] flex items-center gap-1">
                {typingText}
                <span className="inline-flex items-center gap-0.5">
                  <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "300ms" }} />
                </span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Pending file */}
      {pendingFile && (
        <div className="border-t px-3 py-1.5 flex items-center gap-2 bg-muted/50 shrink-0">
          {pendingFile.type.startsWith("image/") ? (
            <Image className="h-4 w-4 text-blue-500 shrink-0" />
          ) : (
            <FileText className="h-4 w-4 text-orange-500 shrink-0" />
          )}
          <span className="text-xs truncate flex-1">{pendingFile.name}</span>
          <Button variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={() => setPendingFile(null)}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}

      {/* Input */}
      <div className="border-t px-3 py-2 shrink-0">
        <div className="flex items-end gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.zip"
            onChange={handleFileSelect}
          />
          <Button
            variant="ghost" size="sm"
            className="shrink-0 h-8 w-8 p-0"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            title={isTh ? "แนบไฟล์" : "Attach file"}
          >
            <Paperclip className="h-3.5 w-3.5" />
          </Button>
          <Textarea
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (e.target.value.trim()) handleTyping();
            }}
            onKeyDown={handleKeyDown}
            placeholder={isTh ? "พิมพ์ข้อความ..." : "Type a message..."}
            className="resize-none min-h-[36px] max-h-[80px] text-sm py-2"
            rows={1}
          />
          <Button
            onClick={handleSend}
            disabled={(!message.trim() && !pendingFile) || sendMutation.isPending || uploading}
            size="sm"
            className="shrink-0 h-8 w-8 p-0 bg-green-600 hover:bg-green-700"
          >
            {sendMutation.isPending || uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
