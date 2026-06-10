<script setup lang="ts">
import { ref, computed, onMounted, h } from "vue";
import ChatHeader from "@/components/chat/ChatHeader.vue";
import ChatMessages, { type Message } from "@/components/chat/ChatMessages.vue";
import ChatInput from "@/components/chat/ChatInput.vue";
import FriendList, { type Friend } from "@/components/chat/FriendList.vue";
import { useAuthStore } from "../stores/auth";
import { useWebSocketStore } from "../stores/websocket";
import { get, post } from "@/utils/request";
import { useNotification, NAvatar, NButton, NIcon } from "naive-ui";
import { CircleCheck, CircleX } from "@vicons/tabler";

const auth = useAuthStore();

const notification = useNotification();

// ---websocket---
const wsStore = useWebSocketStore();

wsStore.setHandlers({
    onChatMessage(data) {
        /* 更新消息列表 */
    },
    onFriendRequest(data) {
        const n = notification.create({
            title: data.fromNickname,
            description: "请求成为你的好友",
            closable: false,
            avatar: () =>
                h(NAvatar, {
                    size: "small",
                    round: true,
                    src: data.fromAvatar,
                }),
            action: () => [
                h(
                    NButton,
                    {
                        size: "small",
                        type: "success",
                        round: true,
                        onClick() {
                            post("/api/friends/accepted", {
                                fromUserId: data.fromUserId,
                                toUserId: auth.user!.id,
                            })
                                .then(() => {
                                    n.destroy();
                                })
                                .catch((e) => {
                                    console.log(e);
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
                            n.destroy();
                        },
                    },
                    {
                        icon: () =>
                            h(NIcon, null, { default: () => h(CircleX) }),
                        default: () => "拒绝",
                    },
                ),
            ],
        });
    },
    onFriendAccepted(_data) {
        getFriends();
    },
});

wsStore.initWebSocket(auth.user!.id);
// ---websocket---

const inputText = ref("");

// ── 好友数据 ──
const friends = ref<Friend[]>([]);

const activeFriendId = ref(0);

// ── 每个好友独立的消息记录 ──
const messagesByFriend = ref<Record<number, Message[]>>({
    1: [
        {
            id: 101,
            content: "你好！欢迎来到 Simple Chat 👋",
            isSelf: false,
            time: "09:30",
        },
        { id: 102, content: "你好！今天天气真好", isSelf: true, time: "09:31" },
    ],
    2: [{ id: 201, content: "嗨 👋", isSelf: false, time: "10:00" }],
    3: [],
    4: [
        {
            id: 401,
            content: "周末一起出去玩吗？",
            isSelf: false,
            time: "昨天 20:15",
        },
        {
            id: 402,
            content: "好呀，想去哪里？",
            isSelf: true,
            time: "昨天 20:16",
        },
    ],
    5: [],
});

const activeFriend = computed(() =>
    friends.value.find((f) => f.id === activeFriendId.value),
);

const messages = computed(
    () => messagesByFriend.value[activeFriendId.value] ?? [],
);

function sendMessage() {
    const text = inputText.value.trim();
    if (!text) return;

    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    messagesByFriend.value[activeFriendId.value].push({
        id: Date.now(),
        content: text,
        isSelf: true,
        time,
    });
    inputText.value = "";

    // 模拟自动回复
    setTimeout(() => {
        const t = new Date();
        messagesByFriend.value[activeFriendId.value].push({
            id: Date.now(),
            content: "已收到你的消息 😊",
            isSelf: false,
            time: `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`,
        });
    }, 1000);
}

const getFriends = async () => {
    try {
        const res = await get<Friend[]>("/api/friends/get", {
            userId: auth.user!.id,
        });
        friends.value = res;
        if (res.length !== 0) {
            activeFriendId.value = res[0]!.id;
        }
    } catch (e) {
        console.log(e);
    }
};

onMounted(() => {
    getFriends();
});
</script>

<template>
    <div class="flex h-screen bg-gray-50">
        <FriendList
            :friends="friends"
            :active-id="activeFriendId"
            :selfId="auth.user!.id"
            @select="activeFriendId = $event"
        />
        <div class="flex flex-col flex-1 overflow-hidden">
            <ChatHeader
                v-if="auth.user !== null"
                :friend-name="activeFriend?.nickname ?? ''"
                :message-count="messages.length"
                :nickname="auth.user!.nickname"
                :username="auth.user!.username"
                :avatar="auth.user!.avatar"
                :logout="auth.logout"
                :logoutwebsocket="wsStore.closeWebSocket"
            />

            <div class="flex flex-col flex-1">
                <ChatMessages :messages="messages" />
                <ChatInput v-model="inputText" @send="sendMessage" />
            </div>
        </div>
    </div>
</template>
