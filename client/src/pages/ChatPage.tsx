import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  MessageCircle, Send, Loader2, User, Clock, FileText,
  Search, Inbox, ChevronRight, Paperclip, Image, Download, X, Bell,
  Zap, Trash2, Archive, ArchiveRestore, Filter, SortDesc, SortAsc,
} from "lucide-react";
import { useLocation, useParams } from "wouter";
import { toast } from "sonner";
import { compressImage, isCompressibleImage, formatFileSize } from "@/lib/imageCompression";
import ChatRatingDialog from "@/components/ChatRatingDialog";
import PushNotificationToggle from "@/components/PushNotificationToggle";
import { SubNavTabs } from "@/components/SubNavTabs";
import { MessageSquareWarning, Star as StarIcon } from "lucide-react";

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
  const [provinceFilter, setProvinceFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "unread" | "read">("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [viewMode, setViewMode] = useState<"active" | "archived">("active");
  const { data: conversations, isLoading } = trpc.chat.conversations.useQuery(undefined, {
    refetchInterval: 5000,
  });
  const { data: unreadCount } = trpc.chat.unreadCount.useQuery(undefined, {
    refetchInterval: 5000,
  });
  const { data: archivedKeys } = trpc.chat.archivedKeys.useQuery();
  const archiveMutation = trpc.chat.archive.useMutation({
    onSuccess: () => { toast.success(isTh ? "จัดเก็บแล้ว" : "Archived"); },
  });
  const unarchiveMutation = trpc.chat.unarchive.useMutation({
    onSuccess: () => { toast.success(isTh ? "นำกลับมาแล้ว" : "Unarchived"); },
  });
  const utils = trpc.useUtils();

  const isOfficer = window.location.pathname.startsWith("/officer");
  const basePath = isOfficer ? "/officer/chat" : "/chat";
  const archivedSet = useMemo(() => new Set(archivedKeys || []), [archivedKeys]);

  // Get unique provinces from conversations (officer view)
  const provinces = useMemo(() => {
    if (!conversations || !isOfficer) return [];
    const set = new Set<string>();
    conversations.forEach((c: any) => {
      if (c.province) set.add(c.province);
    });
    return Array.from(set).sort();
  }, [conversations, isOfficer]);

  const filtered = useMemo(() => {
    if (!conversations) return [];
    let result = conversations;
    // Separate active vs archived
    if (viewMode === "archived") {
      result = result.filter((c: any) => archivedSet.has(c.conversationKey));
    } else {
      result = result.filter((c: any) => !archivedSet.has(c.conversationKey));
    }
    // Province filter for officers
    if (isOfficer && provinceFilter !== "all") {
      result = result.filter((c: any) => c.province === provinceFilter);
    }
    // Status filter
    if (statusFilter === "unread") {
      result = result.filter((c: any) => Number(c.unreadCount || 0) > 0);
    } else if (statusFilter === "read") {
      result = result.filter((c: any) => Number(c.unreadCount || 0) === 0);
    }
    // Search
    if (search) {
      const term = search.toLowerCase();
      result = result.filter((c: any) =>
        (c.conversationKey || "").toLowerCase().includes(term) ||
        (c.lastMessage || "").toLowerCase().includes(term) ||
        (c.senderName || "").toLowerCase().includes(term) ||
        (c.province || "").toLowerCase().includes(term)
      );
    }
    // Sort
    result = [...result].sort((a: any, b: any) => {
      const dateA = new Date(a.lastMessageAt || 0).getTime();
      const dateB = new Date(b.lastMessageAt || 0).getTime();
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });
    return result;
  }, [conversations, search, provinceFilter, statusFilter, sortOrder, viewMode, isOfficer, archivedSet]);

  const handleArchive = (e: React.MouseEvent, key: string) => {
    e.stopPropagation();
    archiveMutation.mutate({ conversationKey: key }, {
      onSuccess: () => utils.chat.archivedKeys.invalidate(),
    });
  };
  const handleUnarchive = (e: React.MouseEvent, key: string) => {
    e.stopPropagation();
    unarchiveMutation.mutate({ conversationKey: key }, {
      onSuccess: () => utils.chat.archivedKeys.invalidate(),
    });
  };

  const archivedCount = conversations ? conversations.filter((c: any) => archivedSet.has(c.conversationKey)).length : 0;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <SubNavTabs tabs={[
        { labelKey: "nav.messages", path: "/chat", icon: MessageCircle },
        { labelKey: "nav.complaints", path: "/complaints", icon: MessageSquareWarning },
        { labelKey: "nav.feedback", path: "/feedback", icon: StarIcon },
      ]} />
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <MessageCircle className="h-6 w-6 text-green-600" />
              {isTh ? "ข้อความ" : "Messages"}
            </h1>
            <PushNotificationToggle />
          </div>
          {unreadCount && unreadCount > 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              {isTh ? `${unreadCount} ข้อความที่ยังไม่อ่าน` : `${unreadCount} unread messages`}
            </p>
          )}
        </div>
      </div>

      {/* View Mode Tabs: Active / Archived */}
      <div className="flex gap-1 bg-muted/50 rounded-lg p-1">
        <button
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            viewMode === "active" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          onClick={() => setViewMode("active")}
        >
          <Inbox className="h-4 w-4" />
          {isTh ? "กล่องข้อความ" : "Inbox"}
        </button>
        <button
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            viewMode === "archived" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          onClick={() => setViewMode("archived")}
        >
          <Archive className="h-4 w-4" />
          {isTh ? "จัดเก็บ" : "Archived"}
          {archivedCount > 0 && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-1">{archivedCount}</Badge>
          )}
        </button>
      </div>

      {/* Search + Filters */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder={isTh ? "ค้นหาข้อความ, ชื่อ, จังหวัด..." : "Search messages, names, provinces..."}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            className="shrink-0"
            onClick={() => setSortOrder(s => s === "newest" ? "oldest" : "newest")}
            title={sortOrder === "newest" ? (isTh ? "ใหม่สุดก่อน" : "Newest first") : (isTh ? "เก่าสุดก่อน" : "Oldest first")}
          >
            {sortOrder === "newest" ? <SortDesc className="h-4 w-4" /> : <SortAsc className="h-4 w-4" />}
          </Button>
        </div>
        <div className="flex gap-2 flex-wrap">
          {/* Status filter pills */}
          <div className="flex gap-1">
            {(["all", "unread", "read"] as const).map(s => (
              <button
                key={s}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  statusFilter === s
                    ? "bg-green-600 text-white"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
                onClick={() => setStatusFilter(s)}
              >
                {s === "all" ? (isTh ? "ทั้งหมด" : "All")
                  : s === "unread" ? (isTh ? "ยังไม่อ่าน" : "Unread")
                  : (isTh ? "อ่านแล้ว" : "Read")}
              </button>
            ))}
          </div>
          {isOfficer && provinces.length > 1 && (
            <select
              value={provinceFilter}
              onChange={e => setProvinceFilter(e.target.value)}
              className="h-7 rounded-full border border-input bg-background px-3 text-xs"
            >
              <option value="all">{isTh ? "ทุกจังหวัด" : "All Provinces"}</option>
              {provinces.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{isTh ? `${filtered.length} รายการ` : `${filtered.length} conversations`}</span>
        <span>{sortOrder === "newest" ? (isTh ? "ใหม่สุดก่อน" : "Newest first") : (isTh ? "เก่าสุดก่อน" : "Oldest first")}</span>
      </div>

      {/* Conversation List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-green-600" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            {viewMode === "archived" ? (
              <>
                <Archive className="h-12 w-12 mb-3 opacity-40" />
                <p className="text-sm">{isTh ? "ไม่มีข้อความที่จัดเก็บ" : "No archived messages"}</p>
                <p className="text-xs mt-1">{isTh ? "ข้อความที่จัดเก็บจะแสดงที่นี่" : "Archived conversations will appear here"}</p>
              </>
            ) : (
              <>
                <Inbox className="h-12 w-12 mb-3 opacity-40" />
                <p className="text-sm">{isTh ? "ยังไม่มีข้อความ" : "No messages yet"}</p>
                <p className="text-xs mt-1">{isTh ? "ข้อความจะปรากฏเมื่อมีการสนทนาเกี่ยวกับคำขอ" : "Messages will appear when conversations start about applications"}</p>
              </>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((conv: any) => {
            const appId = conv.applicationId;
            const key = conv.conversationKey;
            const unread = Number(conv.unreadCount || 0);
            const isArchived = archivedSet.has(key);
            return (
              <Card
                key={key}
                className={`cursor-pointer hover:bg-accent/50 transition-colors group ${unread > 0 ? "border-green-300 dark:border-green-700" : ""}`}
                onClick={() => setLocation(`${basePath}/${encodeURIComponent(key)}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white shrink-0">
                        {appId ? <FileText className="h-5 w-5" /> : <User className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-sm truncate">
                            {appId ? `${isTh ? "คำขอ" : "Application"} #${appId}` : key}
                          </p>
                          {unread > 0 && (
                            <Badge className="bg-green-600 text-white text-[10px] px-1.5 py-0">{unread}</Badge>
                          )}
                          {isOfficer && conv.province && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">{conv.province}</Badge>
                          )}
                        </div>
                        {isOfficer && conv.senderName && (
                          <p className="text-[10px] text-primary/70 truncate">
                            {isTh ? "ผู้ยื่นคำขอ" : "Applicant"}: {conv.senderName}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {conv.lastMessage || (isTh ? "ไม่มีข้อความ" : "No messages")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {conv.lastMessageAt && (
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(conv.lastMessageAt).toLocaleDateString(isTh ? "th-TH" : "en-US", { month: "short", day: "numeric" })}
                        </span>
                      )}
                      {/* Archive/Unarchive button */}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => isArchived ? handleUnarchive(e, key) : handleArchive(e, key)}
                        title={isArchived ? (isTh ? "นำกลับมา" : "Unarchive") : (isTh ? "จัดเก็บ" : "Archive")}
                      >
                        {isArchived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                      </Button>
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

// Typing indicator dots animation component
function TypingDots() {
  return (
    <span className="inline-flex items-center gap-0.5 ml-1">
      <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "0ms" }} />
      <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "150ms" }} />
      <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "300ms" }} />
    </span>
  );
}

function ChatConversation({ conversationKey, userId, userName, userRole, isTh, setLocation }: {
  conversationKey: string; userId: number; userName: string; userRole: string; isTh: boolean; setLocation: (path: string) => void;
}) {
  const [message, setMessage] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [prevMsgCount, setPrevMsgCount] = useState(0);
  const [showNewMsgBanner, setShowNewMsgBanner] = useState(false);
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isAtBottomRef = useRef(true);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isOfficer = window.location.pathname.startsWith("/officer");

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
  const basePath = isOfficer ? "/officer/chat" : "/chat";

  // Real-time polling every 3 seconds
  const { data: msgs, isLoading, refetch } = trpc.chat.messages.useQuery(
    { conversationKey, limit: 100 },
    { refetchInterval: 3000 }
  );
  const { data: participants } = trpc.chat.participants.useQuery({ conversationKey });

  // Heartbeat - update last active every 30 seconds
  const heartbeatMutation = trpc.chat.heartbeat.useMutation();
  useEffect(() => {
    heartbeatMutation.mutate();
    const interval = setInterval(() => heartbeatMutation.mutate(), 30000);
    return () => clearInterval(interval);
  }, []);

  // Online status for participants
  const participantIds = useMemo(() => {
    if (!participants) return [];
    return participants.map((p: any) => p.userId).filter((id: number) => id !== userId);
  }, [participants, userId]);
  const { data: onlineStatuses } = trpc.chat.onlineStatus.useQuery(
    { userIds: participantIds },
    { enabled: participantIds.length > 0, refetchInterval: 15000 }
  );

  // Typing indicator - poll every 2 seconds
  const { data: typingUsers } = trpc.chat.getTyping.useQuery(
    { conversationKey },
    { refetchInterval: 2000 }
  );
  const setTypingMutation = trpc.chat.setTyping.useMutation();

  const sendMutation = trpc.chat.send.useMutation({
    onSuccess: () => {
      setMessage("");
      setPendingFile(null);
      // Clear typing status when message is sent
      setTypingMutation.mutate({ conversationKey, isTyping: false });
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
      refetch();
    },
    onError: (err) => toast.error(isTh ? "ส่งข้อความไม่สำเร็จ" : "Failed to send", { description: err.message }),
  });

  // File upload mutation
  const uploadMutation = trpc.document.upload.useMutation();

  // Handle typing indicator on input change
  const handleTyping = useCallback(() => {
    setTypingMutation.mutate({ conversationKey, isTyping: true });
    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    // Set timeout to clear typing after 4 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      setTypingMutation.mutate({ conversationKey, isTyping: false });
      typingTimeoutRef.current = null;
    }, 4000);
  }, [conversationKey, setTypingMutation]);

  // Cleanup typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      // Clear typing status when leaving conversation
      setTypingMutation.mutate({ conversationKey, isTyping: false });
    };
  }, [conversationKey]);

  // Track scroll position
  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    isAtBottomRef.current = scrollHeight - scrollTop - clientHeight < 50;
    if (isAtBottomRef.current) setShowNewMsgBanner(false);
  }, []);

  // Auto-scroll or show new message banner
  useEffect(() => {
    if (!msgs) return;
    const currentCount = msgs.length;
    if (currentCount > prevMsgCount && prevMsgCount > 0) {
      const latestMsg = msgs[0];
      if (latestMsg && latestMsg.senderId === userId) {
        setTimeout(() => {
          if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }, 50);
      } else if (isAtBottomRef.current) {
        setTimeout(() => {
          if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }, 50);
      } else {
        setShowNewMsgBanner(true);
      }
    } else if (prevMsgCount === 0 && currentCount > 0) {
      setTimeout(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }, 100);
    }
    setPrevMsgCount(currentCount);
  }, [msgs, userId, prevMsgCount]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      setShowNewMsgBanner(false);
    }
  };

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
        toast.error(isTh ? "อัปโหลดไฟล์ไม่สำเร็จ" : "File upload failed", { description: err.message });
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

  const displayMessages = useMemo(() => {
    return [...(msgs || [])].reverse();
  }, [msgs]);

  // Typing indicator text
  const typingText = useMemo(() => {
    if (!typingUsers || typingUsers.length === 0) return null;
    if (typingUsers.length === 1) {
      return `${typingUsers[0].userName} ${isTh ? "กำลังพิมพ์" : "is typing"}`;
    }
    return isTh ? "หลายคนกำลังพิมพ์" : "Several people are typing";
  }, [typingUsers, isTh]);

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-12rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b mb-4">
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-foreground truncate">
            {applicationId ? `${isTh ? "คำขอ" : "Application"} #${applicationId}` : conversationKey}
          </h2>
          {participants && participants.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {participants.filter((p: any) => p.userId !== userId).map((p: any) => {
                const status = onlineStatuses?.find((s: any) => s.userId === p.userId);
                const isOnline = status?.isOnline ?? false;
                const lastSeen = status?.lastActiveAt ? new Date(status.lastActiveAt) : null;
                const lastSeenText = lastSeen
                  ? (() => {
                      const diff = Math.floor((Date.now() - lastSeen.getTime()) / 60000);
                      if (diff < 1) return isTh ? "ออนไลน์" : "online";
                      if (diff < 60) return isTh ? `เห็นล่าสุด ${diff} นาทีที่แล้ว` : `last seen ${diff}m ago`;
                      const hrs = Math.floor(diff / 60);
                      if (hrs < 24) return isTh ? `เห็นล่าสุด ${hrs} ชั่วโมงที่แล้ว` : `last seen ${hrs}h ago`;
                      return isTh ? "ไม่ออนไลน์" : "offline";
                    })()
                  : (isTh ? "ไม่ทราบสถานะ" : "unknown");
                return (
                  <span key={p.userId} className="flex items-center gap-1 text-xs text-muted-foreground" title={lastSeenText}>
                    <span className={`w-2 h-2 rounded-full shrink-0 ${isOnline ? "bg-green-500" : "bg-gray-300"}`} />
                    <span className="truncate max-w-[120px]">{p.name || `User #${p.userId}`}</span>
                    <span className="text-[10px] opacity-70">{isOnline ? (isTh ? "ออนไลน์" : "online") : lastSeenText}</span>
                  </span>
                );
              })}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" title={isTh ? "อัปเดตอัตโนมัติ" : "Auto-refreshing"} />
          <span className="text-[10px] text-muted-foreground">{isTh ? "สด" : "Live"}</span>
        </div>
        {applicationId && (
          <Button variant="outline" size="sm" onClick={() => setLocation(isOfficer ? `/officer/applications/${applicationId}` : `/applications/${applicationId}`)}>
            <FileText className="h-4 w-4 mr-1" />
            {isTh ? "ดูคำขอ" : "View App"}
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-red-500"
          onClick={() => {
            if (window.confirm(isTh ? "ต้องการล้างข้อความทั้งหมดหรือไม่?" : "Clear all messages?")) {
              toast.info(isTh ? "ล้างข้อความสำเร็จ" : "Chat cleared");
            }
          }}
          title={isTh ? "ล้างข้อความ" : "Clear chat"}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        <ExportPdfButton conversationKey={conversationKey} applicationId={applicationId} isTh={isTh} />
      </div>

      {/* Messages */}
      <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto space-y-3 pr-2 mb-4 relative">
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
                      <div className="space-y-2">
                        {isImageFile(msg.fileUrl, msg.fileName || "") ? (
                          <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer">
                            <img
                              src={msg.fileUrl}
                              alt={msg.fileName || "image"}
                              className="max-w-full max-h-48 rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                              loading="lazy"
                            />
                          </a>
                        ) : (
                          <a
                            href={msg.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center gap-2 ${isMe ? "text-white hover:text-white/80" : "text-foreground hover:text-foreground/80"}`}
                          >
                            <div className={`p-2 rounded-lg ${isMe ? "bg-green-700" : "bg-background"}`}>
                              <FileText className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium truncate">{msg.fileName || (isTh ? "ไฟล์แนบ" : "Attachment")}</p>
                              <p className="text-[10px] opacity-70">{isTh ? "คลิกเพื่อดาวน์โหลด" : "Click to download"}</p>
                            </div>
                            <Download className="h-4 w-4 shrink-0" />
                          </a>
                        )}
                        {msg.content && msg.content !== msg.fileName && (
                          <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                        )}
                      </div>
                    ) : msg.messageType === "system" ? (
                      <p className="text-xs italic opacity-80">{msg.content}</p>
                    ) : (
                      <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                    )}
                  </div>
                  <p className={`text-[10px] text-muted-foreground mt-0.5 ${isMe ? "text-right mr-1" : "ml-1"}`}>
                    {new Date(msg.createdAt).toLocaleTimeString(isTh ? "th-TH" : "en-US", { hour: "2-digit", minute: "2-digit" })}
                    {isMe && msg.readAt && <span className="ml-1 text-green-600">✓✓</span>}
                    {isMe && !msg.readAt && <span className="ml-1 opacity-50">✓</span>}
                  </p>
                </div>
              </div>
            );
          })
        )}

        {/* Typing indicator */}
        {typingText && (
          <div className="flex justify-start">
            <div className="max-w-[75%]">
              <div className="rounded-2xl px-4 py-2 bg-muted text-muted-foreground rounded-bl-md">
                <p className="text-xs flex items-center">
                  {typingText}
                  <TypingDots />
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* New message banner */}
      {showNewMsgBanner && (
        <div className="flex justify-center mb-2">
          <Button
            size="sm"
            variant="secondary"
            className="rounded-full shadow-lg animate-bounce text-xs gap-1"
            onClick={scrollToBottom}
          >
            <Bell className="h-3 w-3" />
            {isTh ? "ข้อความใหม่" : "New messages"}
          </Button>
        </div>
      )}

      {/* Pending file preview */}
      {pendingFile && (
        <div className="border rounded-lg p-2 mb-2 flex items-center gap-2 bg-muted/50">
          {pendingFile.type.startsWith("image/") ? (
            <Image className="h-5 w-5 text-blue-500 shrink-0" />
          ) : (
            <FileText className="h-5 w-5 text-orange-500 shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{pendingFile.name}</p>
            <p className="text-[10px] text-muted-foreground">
              {(pendingFile.size / 1024).toFixed(1)} KB
            </p>
          </div>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setPendingFile(null)}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}

      {/* Rating prompt for citizens */}
      {!isOfficer && displayMessages.length > 2 && (
        <div className="border-t px-3 py-1 flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-muted-foreground hover:text-yellow-600 gap-1 h-7"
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

      {/* Canned Responses Picker (officers only) */}
      {isOfficer && <CannedResponsePicker isTh={isTh} onSelect={(content) => setMessage(prev => prev ? prev + "\n" + content : content)} />}

      {/* Input */}
      <div className="border-t pt-3">
        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.zip"
            onChange={handleFileSelect}
          />
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 h-10 w-10 p-0"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            title={isTh ? "แนบไฟล์" : "Attach file"}
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          <Textarea
            value={message}
            onChange={e => {
              setMessage(e.target.value);
              if (e.target.value.trim()) {
                handleTyping();
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder={isTh ? "พิมพ์ข้อความ... (Enter เพื่อส่ง)" : "Type a message... (Enter to send)"}
            className="resize-none min-h-[44px] max-h-[120px]"
            rows={1}
          />
          <Button
            onClick={handleSend}
            disabled={(!message.trim() && !pendingFile) || sendMutation.isPending || uploading}
            className="shrink-0 bg-green-600 hover:bg-green-700"
          >
            {sendMutation.isPending || uploading ? (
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

function CannedResponsePicker({ isTh, onSelect }: { isTh: boolean; onSelect: (content: string) => void }) {
  const [open, setOpen] = useState(false);
  const { data: responses } = trpc.cannedResponse.list.useQuery(undefined, { enabled: open });

  const CATEGORY_LABELS: Record<string, string> = {
    general: isTh ? "ทั่วไป" : "General",
    request_docs: isTh ? "ขอเอกสาร" : "Request Docs",
    approval: isTh ? "อนุมัติ" : "Approval",
    rejection: isTh ? "ปฏิเสธ" : "Rejection",
    inspection: isTh ? "ตรวจพื้นที่" : "Inspection",
    status_update: isTh ? "อัปเดตสถานะ" : "Status Update",
    payment: isTh ? "ชำระเงิน" : "Payment",
    permit: isTh ? "ใบอนุญาต" : "Permit",
  };

  if (!open) {
    return (
      <div className="border-t pt-2 pb-1">
        <Button
          variant="ghost"
          size="sm"
          className="text-xs text-muted-foreground hover:text-primary gap-1"
          onClick={() => setOpen(true)}
        >
          <Zap className="h-3 w-3" />
          {isTh ? "ข้อความสำเร็จรูป" : "Quick Replies"}
        </Button>
      </div>
    );
  }

  return (
    <div className="border-t pt-2 pb-1">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
          <Zap className="h-3 w-3" />
          {isTh ? "เลือกข้อความสำเร็จรูป" : "Select Quick Reply"}
        </span>
        <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setOpen(false)}>
          <X className="h-3 w-3" />
        </Button>
      </div>
      <div className="max-h-[200px] overflow-y-auto space-y-1">
        {(responses || []).map((r: any) => (
          <button
            key={r.id}
            className="w-full text-left px-3 py-2 rounded-md hover:bg-accent transition-colors text-sm"
            onClick={() => {
              onSelect(r.content);
              setOpen(false);
            }}
          >
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">
                {CATEGORY_LABELS[r.category] || r.category}
              </Badge>
              <span className="font-medium text-xs">{r.title}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{r.content}</p>
          </button>
        ))}
        {(!responses || responses.length === 0) && (
          <p className="text-xs text-muted-foreground text-center py-4">
            {isTh ? "ยังไม่มีข้อความสำเร็จรูป" : "No quick replies yet"}
          </p>
        )}
      </div>
    </div>
  );
}

function ExportPdfButton({ conversationKey, applicationId, isTh }: {
  conversationKey: string; applicationId?: number; isTh: boolean;
}) {
  const exportMutation = trpc.chat.exportPdf.useMutation({
    onSuccess: (data) => {
      window.open(data.url, "_blank");
      toast.success(isTh ? "ส่งออก PDF สำเร็จ" : "PDF exported successfully");
    },
    onError: (err) => {
      toast.error(isTh ? "ส่งออก PDF ไม่สำเร็จ" : "PDF export failed", { description: err.message });
    },
  });

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={exportMutation.isPending}
      onClick={() => exportMutation.mutate({ conversationKey, applicationId })}
      title={isTh ? "ส่งออกประวัติสนทนาเป็น PDF" : "Export chat history as PDF"}
    >
      {exportMutation.isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      <span className="ml-1 hidden sm:inline">PDF</span>
    </Button>
  );
}
