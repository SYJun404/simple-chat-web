<script setup lang="ts">
export interface Message {
    id: number;
    content: string;
    isSelf: boolean;
    time: string;
}

defineProps<{
    messages: Message[];
}>();
</script>

<template>
    <div class="flex-1 overflow-y-auto px-4 py-6">
        <div class="mx-auto max-w-3xl space-y-4">
            <div
                v-for="msg in messages"
                :key="msg.id"
                class="flex"
                :class="msg.isSelf ? 'justify-end' : 'justify-start'"
            >
                <div
                    class="max-w-[70%] rounded-2xl px-4 py-2.5 shadow-xs"
                    :class="
                        msg.isSelf
                            ? 'bg-[#18a058] text-white rounded-br-md'
                            : 'bg-white text-gray-800 rounded-bl-md'
                    "
                >
                    <p
                        class="mb-1 text-left text-[11px]"
                        :class="msg.isSelf ? 'text-white/70' : 'text-gray-400'"
                    >
                        {{ msg.time }}
                    </p>
                    <p class="text-sm leading-relaxed">{{ msg.content }}</p>
                </div>
            </div>
        </div>
    </div>
</template>
