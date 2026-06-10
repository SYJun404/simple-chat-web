<script setup lang="ts">
const model = defineModel<string>({ required: true });

const emit = defineEmits<{
    send: [];
}>();

function onKeydown(e: KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (model.value?.trim()) {
            emit("send");
        }
    }
}
</script>

<template>
    <div
        class="border-t border-gray-200 bg-white flex items-center justify-center px-3 sm:px-6 h-14 sm:h-16"
    >
        <div class="mx-auto flex w-full max-w-3xl gap-3">
            <input
                v-model="model"
                type="text"
                placeholder="Type Something..."
                class="flex-1 rounded-full border border-gray-300 px-3 sm:px-4 py-2 sm:py-2.5 text-[16px] sm:text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-[#4a90d9] focus:ring-2 focus:ring-[#4a90d9]/20"
                @keydown="onKeydown"
            />
            <button
                class="shrink-0 rounded-full bg-[#4a90d9] px-4 sm:px-6 py-2 sm:py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3a7bc8] disabled:cursor-not-allowed disabled:opacity-50"
                :disabled="!model?.trim()"
                @click="$emit('send')"
            >
                Send
            </button>
        </div>
    </div>
</template>
