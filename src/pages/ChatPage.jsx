import { useState, useEffect, useRef, useCallback } from "react";
import { API_BASE_URL } from "../config.js";
import {
  connectSocket,
  getSocket,
  sendMessage as socketSendMessage,
  emitTyping,
  emitStopTyping,
  emitMarkSeen,
  checkOnline,
} from "../services/socketService.js";

const API_BASE = API_BASE_URL;

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

// ═══════════════════════════════════════════
// ChatPage - WhatsApp-style chat interface
// ═══════════════════════════════════════════
const ChatPage = ({ onBack, provider, providerType }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserOnline, setOtherUserOnline] = useState(false);
  const [showConversationList, setShowConversationList] = useState(!provider);
  const [loading, setLoading] = useState(true);
  const [sendingFirst, setSendingFirst] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUserId = currentUser.id || currentUser._id;

  // ═══ Connect socket on mount ═══
  useEffect(() => {
    const sock = connectSocket();
    return () => {
      // Don't disconnect globally — other parts may use it
    };
  }, []);

  // ═══ Open conversation with provider if passed ═══
  useEffect(() => {
    if (provider && currentUserId) {
      openOrCreateConversation();
    } else {
      loadConversations();
    }
  }, [provider, currentUserId]);

  // ═══ Socket event listeners ═══
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleNewMessage = (msg) => {
      if (
        activeConversation &&
        msg.conversationId === activeConversation.conversationId
      ) {
        setMessages((prev) => [...prev, msg]);
        scrollToBottom();
        // Mark as seen
        emitMarkSeen({
          conversationId: activeConversation.conversationId,
          senderId: msg.sender,
        });
      }
      // Refresh conversation list
      loadConversations();
    };

    const handleMessageSent = (msg) => {
      if (
        activeConversation &&
        msg.conversationId === activeConversation.conversationId
      ) {
        setMessages((prev) => {
          // Avoid duplicates
          const exists = prev.find((m) => m._id === msg._id);
          if (exists) return prev;
          return [...prev, msg];
        });
        scrollToBottom();
      }
    };

    const handleUserTyping = ({ conversationId, userId }) => {
      if (
        activeConversation &&
        conversationId === activeConversation.conversationId
      ) {
        setIsTyping(true);
      }
    };

    const handleUserStopTyping = ({ conversationId, userId }) => {
      if (
        activeConversation &&
        conversationId === activeConversation.conversationId
      ) {
        setIsTyping(false);
      }
    };

    const handleMessagesSeen = ({ conversationId, seenBy, seenAt }) => {
      if (
        activeConversation &&
        conversationId === activeConversation.conversationId
      ) {
        setMessages((prev) =>
          prev.map((m) =>
            m.sender === currentUserId && !m.seen
              ? { ...m, seen: true, seenAt }
              : m,
          ),
        );
      }
    };

    const handleUserOnline = ({ userId }) => {
      if (activeConversation) {
        const otherId = getOtherUserId(activeConversation);
        if (userId === otherId) setOtherUserOnline(true);
      }
    };

    const handleUserOffline = ({ userId }) => {
      if (activeConversation) {
        const otherId = getOtherUserId(activeConversation);
        if (userId === otherId) setOtherUserOnline(false);
      }
    };

    const handleOnlineStatus = ({ userId, online }) => {
      if (activeConversation) {
        const otherId = getOtherUserId(activeConversation);
        if (userId === otherId) setOtherUserOnline(online);
      }
    };

    const handleConversationUpdated = () => {
      loadConversations();
    };

    socket.on("new_message", handleNewMessage);
    socket.on("message_sent", handleMessageSent);
    socket.on("user_typing", handleUserTyping);
    socket.on("user_stop_typing", handleUserStopTyping);
    socket.on("messages_seen", handleMessagesSeen);
    socket.on("user_online", handleUserOnline);
    socket.on("user_offline", handleUserOffline);
    socket.on("online_status", handleOnlineStatus);
    socket.on("conversation_updated", handleConversationUpdated);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("message_sent", handleMessageSent);
      socket.off("user_typing", handleUserTyping);
      socket.off("user_stop_typing", handleUserStopTyping);
      socket.off("messages_seen", handleMessagesSeen);
      socket.off("user_online", handleUserOnline);
      socket.off("user_offline", handleUserOffline);
      socket.off("online_status", handleOnlineStatus);
      socket.off("conversation_updated", handleConversationUpdated);
    };
  }, [activeConversation, currentUserId]);

  // ═══ Helper functions ═══
  const getOtherUserId = (conv) => {
    if (!conv?.participants) return null;
    const other = conv.participants.find((p) => {
      const pid = p._id || p;
      return pid.toString() !== currentUserId;
    });
    return other?._id || other;
  };

  const getOtherUser = (conv) => {
    if (!conv?.participants) return null;
    return conv.participants.find((p) => {
      const pid = p._id || p;
      return pid.toString() !== currentUserId;
    });
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // ═══ API calls ═══
  const loadConversations = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/chat/conversations`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setConversations(data.data);
      }
    } catch (e) {
      console.error("Failed to load conversations:", e);
    } finally {
      setLoading(false);
    }
  };

  const openOrCreateConversation = async () => {
    try {
      setLoading(true);

      // Ensure we have a valid token
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("❌ No authentication token found");
        alert("Please log in to start a conversation");
        setLoading(false);
        return;
      }

      // Resolve participant ID - use userId for providers
      const participantId = provider.userId || provider._id || provider.id;

      if (!participantId) {
        console.error("❌ No participant ID found in provider:", provider);
        alert("Unable to start conversation - invalid provider");
        setLoading(false);
        return;
      }

      console.log("📱 Creating conversation with:", {
        participantId,
        providerType: providerType || "maid",
        providerName: provider.name,
      });

      const res = await fetch(`${API_BASE}/api/chat/conversations`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          participantId,
          providerType: providerType || "maid",
          providerItemId: provider._id || provider.id,
          providerName: provider.name || "",
          providerImage: provider.image || "",
        }),
      });

      const data = await res.json();

      if (!data.success) {
        console.error("❌ Failed to create conversation:", data.message);
        alert(
          "Failed to create conversation: " + (data.message || "Unknown error"),
        );
        setLoading(false);
        return;
      }

      console.log("✅ Conversation created:", data.data.conversationId);

      setActiveConversation(data.data);
      setOtherUserOnline(data.data.otherUserOnline || false);
      setShowConversationList(false);

      // Load existing messages
      await loadMessages(data.data.conversationId);

      // Check if this is a new conversation (no messages yet)
      // Send auto first message
      const messagesRes = await fetch(
        `${API_BASE}/api/chat/messages/${data.data.conversationId}`,
        { headers: getAuthHeaders() },
      );
      const messagesData = await messagesRes.json();

      if (messagesData.success && messagesData.data.length === 0) {
        console.log("📨 Sending auto first message...");
        setSendingFirst(true);

        // Wait a moment for socket to be ready
        setTimeout(() => {
          const firstMsg =
            "Hi, I found your profile on Baiso and I'm interested in your services. Could you please share your availability and pricing details?";
          socketSendMessage({
            conversationId: data.data.conversationId,
            receiverId: participantId,
            text: firstMsg,
          });
          setSendingFirst(false);

          // Optimistically add to UI
          const optimisticMsg = {
            _id: "temp_first_" + Date.now(),
            conversationId: data.data.conversationId,
            sender: currentUserId,
            receiver: participantId,
            text: firstMsg,
            seen: false,
            createdAt: new Date().toISOString(),
          };
          setMessages([optimisticMsg]);
          scrollToBottom();
        }, 300);
      } else {
        setMessages(messagesData.data);
        scrollToBottom();
      }

      // Check online status
      checkOnline(participantId);
    } catch (e) {
      console.error("❌ Failed to open conversation:", e);
      alert("Network error: Unable to start conversation");
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      const res = await fetch(
        `${API_BASE}/api/chat/messages/${conversationId}`,
        {
          headers: getAuthHeaders(),
        },
      );
      const data = await res.json();
      if (data.success) {
        setMessages(data.data);
        scrollToBottom();
      }
    } catch (e) {
      console.error("Failed to load messages:", e);
    }
  };

  const openConversation = async (conv) => {
    setActiveConversation(conv);
    setShowConversationList(false);
    setOtherUserOnline(conv.otherUserOnline || false);
    await loadMessages(conv.conversationId);

    // Mark as seen
    const otherId = getOtherUserId(conv);
    if (otherId) {
      emitMarkSeen({
        conversationId: conv.conversationId,
        senderId: otherId,
      });
      checkOnline(otherId);
    }
  };

  const handleSend = () => {
    if (!inputText.trim() || !activeConversation) return;

    const receiverId = getOtherUserId(activeConversation);
    if (!receiverId) return;

    socketSendMessage({
      conversationId: activeConversation.conversationId,
      receiverId,
      text: inputText.trim(),
    });

    // Optimistic update
    const optimisticMsg = {
      _id: "temp_" + Date.now(),
      conversationId: activeConversation.conversationId,
      sender: currentUserId,
      receiver: receiverId,
      text: inputText.trim(),
      seen: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMsg]);
    setInputText("");
    scrollToBottom();

    // Stop typing
    emitStopTyping({
      conversationId: activeConversation.conversationId,
      receiverId,
    });
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    if (!activeConversation) return;

    const receiverId = getOtherUserId(activeConversation);
    if (!receiverId) return;

    emitTyping({
      conversationId: activeConversation.conversationId,
      receiverId,
    });

    // Clear existing timeout
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      emitStopTyping({
        conversationId: activeConversation.conversationId,
        receiverId,
      });
    }, 2000);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ═══ Time formatting ═══
  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString([], {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ═══ Back from chat view ═══
  const handleChatBack = () => {
    if (provider) {
      // Came directly from a detail page, go back
      onBack();
    } else {
      // Go back to conversation list
      setActiveConversation(null);
      setMessages([]);
      setShowConversationList(true);
      loadConversations();
    }
  };

  // ═══════════════════════════════════════
  // STYLES
  // ═══════════════════════════════════════
  const styles = {
    container: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "#1a1a1a",
      zIndex: 1000,
      display: "flex",
      flexDirection: "column",
      fontFamily:
        "'Okra', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    },
    // ─── Header ───
    header: {
      display: "flex",
      alignItems: "center",
      padding: "12px 16px",
      background: "rgba(26, 26, 26, 0.95)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(255,255,255,0.08)",
      gap: "12px",
      minHeight: "60px",
    },
    headerBackBtn: {
      width: "36px",
      height: "36px",
      borderRadius: "50%",
      background: "rgba(255,255,255,0.08)",
      border: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      flexShrink: 0,
    },
    headerAvatar: {
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      objectFit: "cover",
      border: "2px solid rgba(255,255,255,0.15)",
      flexShrink: 0,
    },
    headerInfo: {
      flex: 1,
      minWidth: 0,
    },
    headerName: {
      fontSize: "15px",
      fontWeight: "600",
      color: "#ffffff",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    headerStatus: {
      fontSize: "11px",
      fontWeight: "400",
    },
    // ─── Conversation List ───
    listHeader: {
      padding: "16px",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
    },
    listTitle: {
      fontSize: "20px",
      fontWeight: "700",
      color: "#ffffff",
    },
    conversationItem: {
      display: "flex",
      alignItems: "center",
      padding: "14px 16px",
      gap: "12px",
      cursor: "pointer",
      transition: "background 0.15s ease",
      borderBottom: "1px solid rgba(255,255,255,0.04)",
    },
    convAvatarWrap: {
      position: "relative",
      flexShrink: 0,
    },
    convAvatar: {
      width: "50px",
      height: "50px",
      borderRadius: "50%",
      objectFit: "cover",
      border: "2px solid rgba(255,255,255,0.1)",
    },
    onlineDot: {
      position: "absolute",
      bottom: "2px",
      right: "2px",
      width: "12px",
      height: "12px",
      borderRadius: "50%",
      background: "#4caf50",
      border: "2px solid #1a1a1a",
    },
    convInfo: {
      flex: 1,
      minWidth: 0,
    },
    convName: {
      fontSize: "14px",
      fontWeight: "600",
      color: "#ffffff",
      marginBottom: "3px",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    convPreview: {
      fontSize: "12px",
      color: "#888",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    convMeta: {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-end",
      gap: "6px",
      flexShrink: 0,
    },
    convTime: {
      fontSize: "10px",
      color: "#666",
    },
    unreadBadge: {
      minWidth: "18px",
      height: "18px",
      borderRadius: "9px",
      background: "#2196f3",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "10px",
      fontWeight: "700",
      color: "#fff",
      padding: "0 5px",
    },
    // ─── Messages Area ───
    messagesContainer: {
      flex: 1,
      overflowY: "auto",
      padding: "12px 12px 8px",
      display: "flex",
      flexDirection: "column",
      gap: "2px",
      background: "#0d0d0d",
    },
    dateDivider: {
      textAlign: "center",
      padding: "8px 0",
    },
    dateBadge: {
      display: "inline-block",
      padding: "4px 12px",
      background: "rgba(255,255,255,0.06)",
      borderRadius: "8px",
      fontSize: "11px",
      color: "#888",
      fontWeight: "500",
    },
    // ─── Message Bubbles ───
    sentRow: {
      display: "flex",
      justifyContent: "flex-end",
      marginBottom: "2px",
    },
    receivedRow: {
      display: "flex",
      justifyContent: "flex-start",
      marginBottom: "2px",
    },
    sentBubble: {
      maxWidth: "78%",
      padding: "8px 12px",
      background: "#2196f3",
      borderRadius: "16px 16px 4px 16px",
      position: "relative",
    },
    receivedBubble: {
      maxWidth: "78%",
      padding: "8px 12px",
      background: "rgba(255,255,255,0.08)",
      borderRadius: "16px 16px 16px 4px",
      position: "relative",
    },
    msgText: {
      fontSize: "14px",
      lineHeight: "1.45",
      color: "#ffffff",
      wordBreak: "break-word",
    },
    msgMeta: {
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
      gap: "4px",
      marginTop: "3px",
    },
    msgTime: {
      fontSize: "10px",
      color: "rgba(255,255,255,0.5)",
    },
    // ─── Typing Indicator ───
    typingContainer: {
      display: "flex",
      justifyContent: "flex-start",
      padding: "4px 0",
    },
    typingBubble: {
      padding: "10px 16px",
      background: "rgba(255,255,255,0.08)",
      borderRadius: "16px 16px 16px 4px",
      display: "flex",
      gap: "4px",
      alignItems: "center",
    },
    typingDot: {
      width: "6px",
      height: "6px",
      borderRadius: "50%",
      background: "#888",
    },
    // ─── Composer ───
    composer: {
      display: "flex",
      alignItems: "center",
      padding: "8px 12px",
      gap: "8px",
      background: "rgba(26, 26, 26, 0.95)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderTop: "1px solid rgba(255,255,255,0.08)",
    },
    composerBtn: {
      width: "36px",
      height: "36px",
      borderRadius: "50%",
      background: "rgba(255,255,255,0.06)",
      border: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      flexShrink: 0,
    },
    composerInput: {
      flex: 1,
      padding: "10px 16px",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "20px",
      background: "rgba(255,255,255,0.06)",
      color: "#ffffff",
      fontSize: "14px",
      fontFamily:
        "'Okra', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      outline: "none",
      resize: "none",
    },
    sendBtn: {
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      background: "#2196f3",
      border: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      flexShrink: 0,
      transition: "opacity 0.2s ease",
    },
    // ─── Empty State ───
    emptyState: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 20px",
      textAlign: "center",
    },
    emptyIcon: {
      width: "80px",
      height: "80px",
      borderRadius: "50%",
      background: "rgba(33, 150, 243, 0.1)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "20px",
    },
    emptyTitle: {
      fontSize: "18px",
      fontWeight: "600",
      color: "#ffffff",
      marginBottom: "8px",
    },
    emptyText: {
      fontSize: "13px",
      color: "#888",
      lineHeight: "1.5",
      maxWidth: "280px",
    },
    // ─── Loading ───
    loadingContainer: {
      flex: 1,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    loadingDot: {
      width: "8px",
      height: "8px",
      borderRadius: "50%",
      background: "#2196f3",
      margin: "0 3px",
    },
  };

  // ═══ Seen status icon ═══
  const SeenIcon = ({ seen }) => (
    <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
      <path
        d="M1 5L4 8L9 2"
        stroke={seen ? "#4caf50" : "rgba(255,255,255,0.35)"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 5L8 8L13 2"
        stroke={seen ? "#4caf50" : "rgba(255,255,255,0.35)"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  // ═══════════════════════════════════════
  // RENDER: Conversation List View
  // ═══════════════════════════════════════
  if (showConversationList && !activeConversation) {
    return (
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <button style={styles.headerBackBtn} onClick={onBack}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div style={styles.headerInfo}>
            <div style={styles.headerName}>Messages</div>
            <div style={{ ...styles.headerStatus, color: "#888" }}>
              {conversations.length} conversation
              {conversations.length !== 1 ? "s" : ""}
            </div>
          </div>
        </div>

        {/* Conversation List */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {loading ? (
            <div style={styles.loadingContainer}>
              <div style={{ display: "flex", gap: "6px" }}>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      ...styles.loadingDot,
                      animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                    }}
                  />
                ))}
              </div>
            </div>
          ) : conversations.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2196f3"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <div style={styles.emptyTitle}>No conversations yet</div>
              <div style={styles.emptyText}>
                Start a conversation with a service provider by visiting their
                profile and clicking "Chat Now"
              </div>
            </div>
          ) : (
            conversations.map((conv) => {
              const other = conv.otherUser || getOtherUser(conv);
              const displayName = conv.providerName || other?.name || "User";
              const displayImage =
                conv.providerImage || other?.profilePhoto || "";
              const unread = conv.myUnreadCount || 0;

              return (
                <div
                  key={conv._id}
                  style={styles.conversationItem}
                  onClick={() => openConversation(conv)}
                >
                  <div style={styles.convAvatarWrap}>
                    {displayImage ? (
                      <img
                        src={displayImage}
                        alt=""
                        style={styles.convAvatar}
                      />
                    ) : (
                      <div
                        style={{
                          ...styles.convAvatar,
                          background:
                            "linear-gradient(135deg, #2196f3, #1976d2)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "18px",
                          fontWeight: "700",
                          color: "#fff",
                        }}
                      >
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    {conv.otherUserOnline && <div style={styles.onlineDot} />}
                  </div>
                  <div style={styles.convInfo}>
                    <div
                      style={{
                        ...styles.convName,
                        fontWeight: unread > 0 ? "700" : "600",
                      }}
                    >
                      {displayName}
                    </div>
                    <div
                      style={{
                        ...styles.convPreview,
                        color: unread > 0 ? "#ccc" : "#888",
                        fontWeight: unread > 0 ? "500" : "400",
                      }}
                    >
                      {conv.lastMessage?.text || "No messages yet"}
                    </div>
                  </div>
                  <div style={styles.convMeta}>
                    <div style={styles.convTime}>
                      {formatTime(
                        conv.lastMessage?.createdAt || conv.updatedAt,
                      )}
                    </div>
                    {unread > 0 && (
                      <div style={styles.unreadBadge}>{unread}</div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════
  // RENDER: Chat View
  // ═══════════════════════════════════════
  const otherUser = activeConversation
    ? activeConversation.otherUser || getOtherUser(activeConversation)
    : null;
  const chatName =
    activeConversation?.providerName ||
    otherUser?.name ||
    provider?.name ||
    "Chat";
  const chatImage =
    activeConversation?.providerImage ||
    otherUser?.profilePhoto ||
    provider?.image ||
    "";

  // Group messages by date for date dividers
  const groupedMessages = [];
  let lastDate = "";
  messages.forEach((msg) => {
    const msgDate = formatDate(msg.createdAt);
    if (msgDate !== lastDate) {
      groupedMessages.push({ type: "date", date: msgDate });
      lastDate = msgDate;
    }
    groupedMessages.push({ type: "message", data: msg });
  });

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <button style={styles.headerBackBtn} onClick={handleChatBack}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        {chatImage ? (
          <img src={chatImage} alt="" style={styles.headerAvatar} />
        ) : (
          <div
            style={{
              ...styles.headerAvatar,
              background: "linear-gradient(135deg, #2196f3, #1976d2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "16px",
              fontWeight: "700",
              color: "#fff",
            }}
          >
            {chatName.charAt(0).toUpperCase()}
          </div>
        )}

        <div style={styles.headerInfo}>
          <div style={styles.headerName}>{chatName}</div>
          <div
            style={{
              ...styles.headerStatus,
              color: isTyping
                ? "#4caf50"
                : otherUserOnline
                  ? "#4caf50"
                  : "#888",
            }}
          >
            {isTyping ? "typing..." : otherUserOnline ? "Online" : "Offline"}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={styles.messagesContainer}>
        {loading ? (
          <div style={styles.loadingContainer}>
            <div style={{ display: "flex", gap: "6px" }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    ...styles.loadingDot,
                    animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }}
                />
              ))}
            </div>
          </div>
        ) : messages.length === 0 && !sendingFirst ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>
              <svg
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#2196f3"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <div style={styles.emptyTitle}>Start a conversation</div>
            <div style={styles.emptyText}>
              Start a conversation with this service provider.
            </div>
          </div>
        ) : (
          <>
            {groupedMessages.map((item, idx) => {
              if (item.type === "date") {
                return (
                  <div key={`date-${idx}`} style={styles.dateDivider}>
                    <span style={styles.dateBadge}>{item.date}</span>
                  </div>
                );
              }

              const msg = item.data;
              const isSent =
                msg.sender === currentUserId ||
                msg.sender?._id === currentUserId;

              return (
                <div
                  key={msg._id || idx}
                  style={isSent ? styles.sentRow : styles.receivedRow}
                >
                  <div
                    style={isSent ? styles.sentBubble : styles.receivedBubble}
                  >
                    {msg.image && (
                      <img
                        src={msg.image}
                        alt=""
                        style={{
                          maxWidth: "100%",
                          borderRadius: "8px",
                          marginBottom: msg.text ? "6px" : "0",
                        }}
                      />
                    )}
                    {msg.text && <div style={styles.msgText}>{msg.text}</div>}
                    <div style={styles.msgMeta}>
                      <span style={styles.msgTime}>
                        {formatTime(msg.createdAt)}
                      </span>
                      {isSent && <SeenIcon seen={msg.seen} />}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div style={styles.typingContainer}>
                <div style={styles.typingBubble}>
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      style={{
                        ...styles.typingDot,
                        animation: `pulse 1.2s ease-in-out ${i * 0.3}s infinite`,
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      <div style={styles.composer}>
        {/* Emoji Button */}
        <button style={styles.composerBtn}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#888"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M8 14s1.5 2 4 2 4-2 4-2" />
            <line x1="9" y1="9" x2="9.01" y2="9" />
            <line x1="15" y1="9" x2="15.01" y2="9" />
          </svg>
        </button>

        {/* Image Upload Button */}
        <button style={styles.composerBtn}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#888"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        </button>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          style={styles.composerInput}
          placeholder="Type a message..."
          value={inputText}
          onChange={handleInputChange}
          onKeyDown={handleKeyPress}
        />

        {/* Send Button */}
        <button
          style={{
            ...styles.sendBtn,
            opacity: inputText.trim() ? 1 : 0.4,
          }}
          onClick={handleSend}
          disabled={!inputText.trim()}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ChatPage;
