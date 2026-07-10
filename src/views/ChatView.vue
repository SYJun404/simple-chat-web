<script setup lang="ts">
import { ref, computed, onMounted, h } from "vue";
import ChatHeader from "@/components/chat/ChatHeader.vue";
import ChatMessages, { type Message } from "@/components/chat/ChatMessages.vue";
import ChatInput from "@/components/chat/ChatInput.vue";
import FriendList, { type Friend } from "@/components/chat/FriendList.vue";
import { useAuthStore } from "../stores/auth";
import { useWebSocketStore, type FriendRequestData } from "../stores/websocket";
import { get, post } from "@/utils/request";
import { useNotification, useMessage, NAvatar, NButton, NIcon } from "naive-ui";
import { CircleCheck, CircleX } from "@vicons/tabler";

const auth = useAuthStore();

const notification = useNotification();
const mesNaive = useMessage();

// ---websocket---
const wsStore = useWebSocketStore();

wsStore.setHandlers({
    onChatMessage(data) {
        const key = chatKey(data.toUserId, data.fromUserId);
        const list = (messagesByFriend.value[key] ??= []);
        list.push({
            id: data.id,
            fromUserId: data.fromUserId,
            toUserId: data.toUserId,
            content: data.content,
            sendTime: data.sendTime,
            isRead: 1,
        });
        console.log(messagesByFriend.value);
        if (data.fromUserId !== activeFriendId.value) {
            const friend = friends.value.find((f) => f.id === data.fromUserId);
            if (friend === undefined) return;
            mesNaive.success(`${friend.nickname} 给你发了条新信息！`);
        }
    },
    onFriendRequest(data) {
        renderNoticeFriend(data);
    },
    onFriendAccepted(_data) {
        getFriends();
    },
});

wsStore.initWebSocket(auth.user!.username);
// ---websocket---

const inputText = ref("");

// ── 好友数据（假数据） ──
const friends = ref<Friend[]>([]);

const activeFriendId = ref(0);

// ── 移动端响应式 ──
const isMobile = ref(window.innerWidth < 768);
const showMobileFriendList = ref(true);

function onResize() {
    isMobile.value = window.innerWidth < 768;
    // 从手机切回桌面时，确保两个面板都可见
    if (!isMobile.value) {
        showMobileFriendList.value = true;
    }
}

window.addEventListener("resize", onResize);

function selectFriend(id: number) {
    activeFriendId.value = id;
    if (isMobile.value) {
        showMobileFriendList.value = false;
    }
}

function backToFriendList() {
    showMobileFriendList.value = true;
}

function chatKey(a: number, b: number): string {
    return a < b ? `${a}|${b}` : `${b}|${a}`;
}

// ── 每个好友独立的消息记录 ──
const messagesByFriend = ref<Record<string, Message[]>>({});

const activeFriend = computed(() =>
    friends.value.find((f) => f.id === activeFriendId.value),
);

const messages = computed(() => {
    const key = chatKey(auth.user!.id, activeFriendId.value);
    return messagesByFriend.value[key] ?? [];
});

const sendMessage = () => {
    const text = inputText.value.trim();

    if (!text) return;

    const now = new Date();

    const friendId = activeFriendId.value;

    const request = {
        fromUserId: auth.user!.id,
        toUserId: friendId,
        content: text,
        sendTime: now.toISOString(),
        isRead: 1,
    };

    post<Message>("/api/chat/send", {
        ...request,
    })
        .then((info) => {
            const key = chatKey(auth.user!.id, friendId);
            // 如果该朋友的聊天记录不存在，先初始化为一个空数组
            messagesByFriend.value[key] ||= [];

            messagesByFriend.value[key].push({
                ...request,
                id: info.id,
            });
        })
        .catch((_e) => {
            mesNaive.error("发送消息失败");
        })
        .finally(() => {
            inputText.value = "";
        });
};

const getFriends = async () => {
    try {
        const res = await get<Friend[]>("/api/friends/get", {
            userId: auth.user!.id,
        });

        friends.value = res.sort((a, b) => {
            if (b.status === 1 && a.status !== 1) return 1;
            if (a.status === 1 && b.status !== 1) return -1;
            return 0;
        });

        if (res.length !== 0) {
            activeFriendId.value = res[0]!.id;
        }
    } catch (e) {
        console.log(e);
    }
};

const getChatHistory = async () => {
    try {
        const res = await get<Message[]>("/api/chat/history", {
            userId: auth.user!.id,
        });
        if (res.length === 0) return;

        // 按 FromUserId|ToUserId 分组（小|大）
        const grouped: Record<string, Message[]> = {};
        for (const msg of res) {
            const key = chatKey(msg.fromUserId, msg.toUserId);
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(msg);
        }
        messagesByFriend.value = grouped;
    } catch (e) {
        console.log(e);
    }
};

const renderNoticeFriend = (data: FriendRequestData) => {
    const n = notification.create({
        title: data.fromNickname,
        description: "请求成为你的好友",
        closable: false,
        avatar: () =>
            h(NAvatar, {
                size: "small",
                round: true,
                src: `/icons/${data.fromUserId % 5}.png`,
            }),
        action: () => [
            h(
                NButton,
                {
                    size: "small",
                    type: "success",
                    round: true,
                    onClick() {
                        const recordId = Number(
                            localStorage.getItem("pendingFriendRequestId"),
                        );
                        post("/api/friends/accepted", {
                            fromUserId: data.fromUserId,
                            toUserId: auth.user!.id,
                            recordId: data.fromRecordId,
                        })
                            .then(() => {
                                n.destroy();
                            })
                            .catch((e) => {
                                n.destroy();
                            });
                    },
                },
                {
                    icon: () =>
                        h(NIcon, null, { default: () => h(CircleCheck) }),
                    default: () => "同意",
                },
            ),
            h(
                NButton,
                {
                    size: "small",
                    type: "error",
                    style: "margin-left: 12px",
                    round: true,
                    onClick() {
                        post(
                            "/api/friends/requests/mark-read?recordId=" +
                                data.fromRecordId,
                        )
                            .then(() => {
                                n.destroy();
                            })
                            .catch((e) => {
                                n.destroy();
                            });
                        n.destroy();
                    },
                },
                {
                    icon: () => h(NIcon, null, { default: () => h(CircleX) }),
                    default: () => "拒绝",
                },
            ),
        ],
    });
};

const getFriendRequestList = async () => {
    try {
        const res = await get<FriendRequestData[]>(
            "/api/friends/pending-requests",
            {
                userId: auth.user!.username,
            },
        );
        if (res.length !== 0) {
            // 遍历所有待处理的好友请求并显示通知
            for (const req of res) {
                renderNoticeFriend(req);
            }
        }
    } catch (e) {
        console.log(e);
    }
};

onMounted(async () => {
    await getChatHistory();
    await getFriends();
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await getFriendRequestList();
});
</script>

<template>
    <div class="flex h-dvh bg-gray-100">
        <!-- 好友列表（桌面端始终可见；移动端通过 showMobileFriendList 切换） -->
        <FriendList
            v-show="!isMobile || showMobileFriendList"
            :friends="friends"
            :active-id="activeFriendId"
            :selfId="auth.user!.id"
            @select="selectFriend"
        />

        <!-- 聊天区域（桌面端始终可见；移动端选择好友后可见） -->
        <div
            v-show="!isMobile || !showMobileFriendList"
            class="flex flex-col flex-1 min-w-0"
        >
            <ChatHeader
                v-if="auth.user !== null"
                :friend-name="activeFriend?.nickname ?? ''"
                :message-count="messages.length"
                :userId="auth.user!.id"
                :nickname="auth.user!.nickname"
                :username="auth.user!.username"
                :avatar="auth.user!.avatar"
                :logout="auth.logout"
                :logoutwebsocket="wsStore.closeWebSocket"
                :show-back="isMobile"
                @back="backToFriendList"
            />

            <div class="flex flex-col flex-1 overflow-hidden">
                <ChatMessages
                    :messages="messages"
                    :current-user-id="auth.user!.id"
                />
                <ChatInput v-model="inputText" @send="sendMessage" />
            </div>
        </div>
    </div>
</template>
