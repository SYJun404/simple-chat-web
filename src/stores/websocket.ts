import { defineStore } from "pinia";
import { ref } from "vue";

export interface ChatMessage {
    id: number;
    fromUserId: number;
    toUserId: number;
    content: string;
    sendTime: string;
    isRead: number;
}

export interface FriendRequestData {
    fromUserId: number;
    fromNickname: string;
    fromRecordId: number;
}

export interface FriendAcceptedData {
    newFriendId: number;
}

type WsMessage =
    | { type: "chat"; data: ChatMessage }
    | { type: "friend_request"; data: FriendRequestData }
    | { type: "friend_accepted"; data: FriendAcceptedData };

interface NotificationHandlers {
    onFriendRequest: (data: FriendRequestData) => void;
    onFriendAccepted: (data: FriendAcceptedData) => void;
    onChatMessage: (data: ChatMessage) => void;
}

export const useWebSocketStore = defineStore("websocket", () => {
    const socket = ref<WebSocket | null>(null);
    const isConnected = ref(false);

    let handlers: NotificationHandlers | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let reconnectAttempts = 0;
    const MAX_RECONNECT = 5;

    /**
     * 注册通知回调（在 ChatView 中调用）
     */
    function setHandlers(h: NotificationHandlers) {
        handlers = h;
    }

    function initWebSocket(username: string) {
        if (socket.value && socket.value.readyState === WebSocket.OPEN) return;
        if (socket.value) socket.value.close();

        const wsBaseUrl = import.meta.env.DEV
            ? "ws://localhost:8080"
            : `${location.protocol === "https:" ? "wss:" : "ws:"}//${location.host}`;

        socket.value = new WebSocket(
            `${wsBaseUrl}/ws/chat?username=${username}`,
        );

        socket.value.onopen = () => {
            isConnected.value = true;
            reconnectAttempts = 0;
        };

        socket.value.onmessage = (e: MessageEvent) => {
            try {
                const msg: WsMessage = JSON.parse(e.data);
                switch (msg.type) {
                    case "chat":
                        handlers?.onChatMessage(msg.data);
                        break;
                    case "friend_request":
                        handlers?.onFriendRequest(msg.data);
                        break;
                    case "friend_accepted":
                        handlers?.onFriendAccepted(msg.data);
                        break;
                }
            } catch {
                console.warn("WebSocket: 解析消息失败", e.data);
            }
        };

        socket.value.onerror = () => {
            console.error("WebSocket: 连接异常");
        };

        socket.value.onclose = () => {
            isConnected.value = false;
            socket.value = null;
            tryReconnect(username);
        };
    }

    function tryReconnect(username: string) {
        if (reconnectAttempts >= MAX_RECONNECT) return;
        reconnectAttempts++;
        reconnectTimer = setTimeout(() => {
            initWebSocket(username);
        }, 3000 * reconnectAttempts);
    }

    function closeWebSocket() {
        if (reconnectTimer) clearTimeout(reconnectTimer);
        reconnectTimer = null;
        reconnectAttempts = MAX_RECONNECT;
        socket.value?.close();
        socket.value = null;
        isConnected.value = false;
    }

    /**
     * 发送消息
     */
    function send(data: Record<string, unknown>) {
        if (socket.value?.readyState === WebSocket.OPEN) {
            socket.value.send(JSON.stringify(data));
        }
    }

    return {
        socket,
        isConnected,
        setHandlers,
        initWebSocket,
        closeWebSocket,
        send,
    };
});
