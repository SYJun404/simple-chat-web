<script setup lang="ts">
defineProps<{
    friendName: string;
    messageCount: number;
}>();
</script>

<template>
    <header
        class="flex items-center justify-between border-b border-gray-200 bg-white px-6 h-16 shadow-xs"
    >
        <div class="flex items-center gap-3">
            <img class="h-8 w-8" src="/chat.png" alt="Logo" />
            <h1 class="text-lg font-semibold text-gray-800">Simple Chat</h1>
            <span v-if="friendName" class="text-sm text-gray-400"
                >/ {{ friendName }}</span
            >
        </div>
        <div class="text-sm text-gray-400">{{ messageCount }} 条消息</div>
    </header>
</template>
