<script setup lang="ts">
import { ref, computed } from "vue";
import ChatHeader from "@/components/chat/ChatHeader.vue";
import ChatMessages, { type Message } from "@/components/chat/ChatMessages.vue";
import ChatInput from "@/components/chat/ChatInput.vue";
import FriendList, { type Friend } from "@/components/chat/FriendList.vue";

// ── 好友数据 ──
const friends = ref<Friend[]>([
    { id: 1, name: "小明", avatar: "😊", online: true },
    { id: 2, name: "小红", avatar: "🌸", online: true },
    { id: 3, name: "小刚", avatar: "💪", online: false },
    { id: 4, name: "小丽", avatar: "🌟", online: true },
    { id: 5, name: "大白", avatar: "🤖", online: false },
]);

const activeFriendId = ref(friends.value[0].id);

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

const inputText = ref("");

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
</script>

<template>
    <div class="flex h-screen flex-col bg-gray-50">
        <ChatHeader
            :friend-name="activeFriend?.name ?? ''"
            :message-count="messages.length"
        />

        <div class="flex flex-1 overflow-hidden">
            <FriendList
                :friends="friends"
                :active-id="activeFriendId"
                @select="activeFriendId = $event"
            />
            <div class="flex flex-col flex-1">
                <ChatMessages :messages="messages" />
                <ChatInput v-model="inputText" @send="sendMessage" />
            </div>
        </div>
    </div>
</template>
