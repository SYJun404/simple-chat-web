<script setup lang="ts">
import { ref, watch, nextTick } from "vue";

export interface Message {
    id: number;
    fromUserId: number;
    toUserId: number;
    content: string;
    sendTime: string;
    isRead: number;
}

const props = defineProps<{
    messages: Message[];
    currentUserId: number;
}>();

const scrollRef = ref<HTMLElement | null>(null);

function scrollToBottom() {
    nextTick(() => {
        if (scrollRef.value) {
            scrollRef.value.scrollTop = scrollRef.value.scrollHeight;
        }
    });
}

watch(() => props.messages.length, scrollToBottom, { immediate: true });

function formatTime(iso: string): string {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function isSameDay(a: string, b: string): boolean {
    const da = new Date(a);
    const db = new Date(b);
    return (
        da.getFullYear() === db.getFullYear() &&
        da.getMonth() === db.getMonth() &&
        da.getDate() === db.getDate()
    );
}

function shouldShowDate(idx: number, msgs: Message[]): boolean {
    if (idx === 0) return true;
    return !isSameDay(msgs[idx - 1]!.sendTime, msgs[idx]!.sendTime);
}

function formatDate(iso: string): string {
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const today = new Date();
    if (
        today.getFullYear() === y &&
        today.getMonth() + 1 === m &&
        today.getDate() === day
    )
        return "今天";
    const yesterday = new Date(Date.now() - 86400000);
    if (
        yesterday.getFullYear() === y &&
        yesterday.getMonth() + 1 === m &&
        yesterday.getDate() === day
    )
        return "昨天";
    return `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
</script>

<template>
    <div
        ref="scrollRef"
        class="flex-1 overflow-y-auto px-3 sm:px-4 py-4 sm:py-6"
    >
        <div class="mx-auto max-w-3xl space-y-3">
            <template v-for="(msg, idx) in messages" :key="msg.id">
                <!-- 日期分隔 -->
                <div
                    v-if="shouldShowDate(idx, messages)"
                    class="py-2 text-center"
                >
                    <span
                        class="rounded-full bg-gray-200 px-3 py-1 text-[11px] text-gray-500"
                    >
                        {{ formatDate(msg.sendTime) }}
                    </span>
                </div>

                <div
                    class="flex"
                    :class="
                        msg.fromUserId === currentUserId
                            ? 'justify-end'
                            : 'justify-start'
                    "
                >
                    <div
                        class="max-w-[70%] rounded-2xl px-4 py-2.5 shadow-xs"
                        :class="
                            msg.fromUserId === currentUserId
                                ? 'bg-[#18a058] text-white rounded-br-md'
                                : 'bg-white text-gray-800 rounded-bl-md'
                        "
                    >
                        <p
                            class="mb-1 text-left text-[11px]"
                            :class="
                                msg.fromUserId === currentUserId
                                    ? 'text-white/70'
                                    : 'text-gray-400'
                            "
                        >
                            {{ formatTime(msg.sendTime) }}
                        </p>
                        <p class="text-sm leading-relaxed">{{ msg.content }}</p>
                    </div>
                </div>
            </template>
        </div>
    </div>
</template>
