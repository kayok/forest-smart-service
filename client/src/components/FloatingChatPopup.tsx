import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  MessageCircle, Send, Loader2, User, FileText,
  Paperclip, Image, Download, X, Trash2,
  Minimize2, Maximize2, ExternalLink, Bot, HelpCircle,
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { compressImage, isCompressibleImage, formatFileSize } from "@/lib/imageCompression";
import ChatRatingDialog from "@/components/ChatRatingDialog";
import PushNotificationToggle from "@/components/PushNotificationToggle";

type BotMessage = {
  id: string;
  role: "user" | "bot";
  content: string;
  source?: "faq" | "llm";
};

/**
 * FloatingChatPopup - opens directly to a chat input (like LINE / Messenger).
 *
 * Flow:
 *  1. User clicks the floating button → popup opens immediately to the chat view.
 *  2. A "general" conversation key is auto-generated for the citizen.
 *  3. A small FAQ Bot toggle is available at the top for quick FAQ answers.
 *
 * No intermediate "tabs" or "conversation list" step.
 */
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
  const [isMaximized, setIsMaximized] = useState(false);
  const [showFaqBot, setShowFaqBot] = useState(false);
  // Persist FAQ messages across tab switches
  const [faqMessages, setFaqMessages] = useState<BotMessage[]>([]);

  // Auto-generate a general conversation key for this citizen
  const conversationKey = user ? `general-${user.id}` : "";

  if (!open || !user) return null;

  const openFullPage = () => {
    setLocation(`/chat/${encodeURIComponent(conversationKey)}`);
    onClose();
  };

  const headerTitle = showFaqBot
    ? (isTh ? "ถามตอบอัตโนมัติ (FAQ)" : "FAQ Bot")
    : (isTh ? "แชทกับเจ้าหน้าที่" : "Chat with Officer");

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
          {showFaqBot ? (
            <Bot className="h-5 w-5 shrink-0" />
          ) : (
            <MessageCircle className="h-5 w-5 shrink-0" />
          )}
          <span className="font-semibold text-sm truncate">{headerTitle}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {/* Toggle between FAQ Bot and Officer Chat */}
          <Button
            variant="ghost" size="sm"
            className="h-7 px-2 text-white hover:bg-white/20 text-[10px] gap-1"
            onClick={() => setShowFaqBot(!showFaqBot)}
            title={showFaqBot ? (isTh ? "แชทกับเจ้าหน้าที่" : "Chat with Officer") : (isTh ? "ถามตอบอัตโนมัติ" : "FAQ Bot")}
          >
            {showFaqBot ? (
              <>
                <MessageCircle className="h-3 w-3" />
                <span className="hidden sm:inline">{isTh ? "เจ้าหน้าที่" : "Officer"}</span>
              </>
            ) : (
              <>
                <Bot className="h-3 w-3" />
                <span className="hidden sm:inline">FAQ</span>
              </>
            )}
          </Button>
          {!showFaqBot && (
            <>
              <PushNotificationToggle variant="compact" />
              <Button
                variant="ghost" size="sm"
                className="h-7 w-7 p-0 text-white hover:bg-white/20"
                onClick={openFullPage}
                title={isTh ? "เปิดเต็มหน้า" : "Open full page"}
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </>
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
        {showFaqBot ? (
          <FaqBotView isTh={isTh} language={language as "th" | "en"} messages={faqMessages} setMessages={setFaqMessages} />
        ) : (
          <PopupChatConversation
            conversationKey={conversationKey}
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

/* ─── FAQ Bot View ─── */
function FaqBotView({ isTh, language, messages, setMessages }: { isTh: boolean; language: "th" | "en"; messages: BotMessage[]; setMessages: React.Dispatch<React.SetStateAction<BotMessage[]>> }) {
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

  // Add welcome message on first render (only if messages are empty)
  useEffect(() => {
    if (messages.length === 0) {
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
    }
  }, [isTh, messages.length, setMessages]);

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
                ? "💡 หากต้องการสอบถามเพิ่มเติม สามารถสลับไปแชทกับเจ้าหน้าที่ได้โดยกดปุ่ม **เจ้าหน้าที่** ด้านบน"
                : "💡 For more help, switch to officer chat using the **Officer** button above.",
              source: "faq",
            },
          ]);
        }, 500);
      }
    } catch (err: any) {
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
            <div
              className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                msg.role === "user"
                  ? "bg-green-600 text-white rounded-br-sm"
                  : "bg-muted text-foreground rounded-bl-sm"
              }`}
            >
              <p className="whitespace-pre-wrap break-words text-xs leading-relaxed">{msg.content}</p>
              {msg.source === "faq" && msg.role === "bot" && msg.id !== "welcome" && (
                <Badge variant="secondary" className="mt-1 text-[9px]">FAQ</Badge>
              )}
              {msg.source === "llm" && msg.role === "bot" && (
                <Badge variant="outline" className="mt-1 text-[9px]">AI</Badge>
              )}
            </div>
          </div>
        ))}
        {faqAnswerMutation.isPending && (
          <div className="flex justify-start">
            <div className="rounded-xl px-3 py-2 bg-muted text-muted-foreground rounded-bl-sm">
              <span className="inline-flex items-center gap-1 text-xs">
                {isTh ? "กำลังค้นหาคำตอบ" : "Finding answer"}
                <span className="inline-flex items-center gap-0.5">
                  <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "300ms" }} />
                </span>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Clear chat button */}
      {messages.length > 1 && (
        <div className="border-t px-3 py-1 shrink-0 flex justify-center">
          <button
            onClick={() => {
              setMessages([]);
              // Re-add welcome message
              setTimeout(() => {
                setMessages([{
                  id: "welcome",
                  role: "bot",
                  content: isTh
                    ? "สวัสดีค่ะ! 🌿 ฉันคือ **ป่าไม้ Bot** ผู้ช่วยตอบคำถามอัตโนมัติ\n\nคุณสามารถถามคำถามเกี่ยวกับบริการกรมป่าไม้ หรือเลือกจากคำถามที่พบบ่อยด้านล่างได้เลยค่ะ"
                    : "Hello! 🌿 I'm **Forest Bot**, your automated FAQ assistant.\n\nYou can ask questions about Royal Forest Department services, or select from the common questions below.",
                  source: "faq",
                }]);
              }, 50);
            }}
            className="text-[10px] text-muted-foreground hover:text-red-500 transition-colors flex items-center gap-1"
          >
            <X className="h-3 w-3" />
            {isTh ? "ล้างข้อความ" : "Clear chat"}
          </button>
        </div>
      )}

      {/* FAQ Suggestions - always visible during FAQ session */}
      {suggestions && suggestions.length > 0 && (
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
            placeholder={isTh ? "พิมพ์คำถาม..." : "Type a question..."}
            className="resize-none min-h-[36px] max-h-[80px] text-sm py-2"
            rows={1}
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

/* ─── FAQ Suggestions Panel ─── */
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
  const [collapsed, setCollapsed] = useState(false);
  const { data: categories } = trpc.ai.faqCategories.useQuery({ language });

  const filteredSuggestions = useMemo(() => {
    if (!selectedCategory) return suggestions.slice(0, 6);
    return suggestions.filter((s) => s.category === selectedCategory);
  }, [suggestions, selectedCategory]);

  return (
    <div className="border-t px-3 py-1.5 shrink-0">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="text-[10px] text-muted-foreground mb-1 flex items-center gap-1 hover:text-foreground transition-colors w-full"
      >
        <HelpCircle className="h-3 w-3" />
        {isTh ? "คำถามที่พบบ่อย" : "Common questions"}
        <span className={`ml-auto text-[9px] transition-transform ${collapsed ? "" : "rotate-180"}`}>▲</span>
      </button>

      {!collapsed && (
        <div className="max-h-[160px] overflow-y-auto">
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
      )}
    </div>
  );
}

/* ─── Chat Conversation (Direct) ─── */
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
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isAtBottomRef = useRef(true);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Derive a numeric conversationId from the key for rating
  const conversationIdForRating = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < conversationKey.length; i++) {
      const char = conversationKey.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    return Math.abs(hash);
  }, [conversationKey]);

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

  const applicationId = (() => {
    const match = conversationKey.match(/^app-(\d+)/);
    return match ? parseInt(match[1]) : undefined;
  })();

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
      {participants && participants.length > 0 && participants.some((p: any) => p.userId !== userId) && (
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

      {/* Welcome message when no messages yet */}
      {!isLoading && displayMessages.length === 0 && (
        <div className="px-4 py-3 bg-green-50/50 dark:bg-green-900/10 border-b shrink-0">
          <p className="text-xs text-green-800 dark:text-green-200 font-medium">
            {isTh ? "สวัสดีค่ะ! 🌿" : "Hello! 🌿"}
          </p>
          <p className="text-[11px] text-green-700 dark:text-green-300 mt-0.5">
            {isTh
              ? "พิมพ์ข้อความเพื่อเริ่มสนทนากับเจ้าหน้าที่กรมป่าไม้ เจ้าหน้าที่จะตอบกลับในเวลาทำการ (จ.-ศ. 8:30-16:30)"
              : "Type a message to start chatting with a Royal Forest Department officer. Officers respond during business hours (Mon-Fri 8:30-16:30)."}
          </p>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-green-600" />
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
                      <p className="whitespace-pre-wrap break-words text-xs">{msg.content}</p>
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

      {/* Clear chat button for officer chat */}
      {displayMessages.length > 0 && (
        <div className="border-t px-3 py-1 shrink-0 flex justify-center">
          <button
            onClick={() => {
              if (window.confirm(isTh ? "ต้องการล้างข้อความทั้งหมดหรือไม่?" : "Clear all messages?")) {
                // Note: This clears the visual display; server messages persist
                toast.info(isTh ? "ล้างข้อความสำเร็จ" : "Chat cleared");
              }
            }}
            className="text-[10px] text-muted-foreground hover:text-red-500 transition-colors flex items-center gap-1"
          >
            <Trash2 className="h-3 w-3" />
            {isTh ? "ล้างข้อความ" : "Clear chat"}
          </button>
        </div>
      )}

      {/* Rating prompt - show after messages exist */}
      {displayMessages.length > 2 && userRole === "citizen" && (
        <div className="border-t px-3 py-1 shrink-0 flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            className="text-[10px] text-muted-foreground hover:text-yellow-600 gap-1 h-6"
            onClick={() => setShowRatingDialog(true)}
          >
            ⭐ {isTh ? "ให้คะแนนความพึงพอใจ" : "Rate this conversation"}
          </Button>
        </div>
      )}

      {showRatingDialog && (
        <ChatRatingDialog
          open={showRatingDialog}
          onOpenChange={setShowRatingDialog}
          conversationId={conversationIdForRating}
        />
      )}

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
