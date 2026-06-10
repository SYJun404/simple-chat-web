<script setup lang="ts">
import { post } from "@/utils/request";
import { NPopconfirm, NIcon } from "naive-ui";
import { ArrowLeft } from "@vicons/tabler";
import { useRouter } from "vue-router";

const props = defineProps<{
    friendName: string;
    messageCount: number;
    nickname: string;
    username: string;
    avatar: string;
    logout: () => void;
    logoutwebsocket: () => void;
    showBack?: boolean;
}>();

const emit = defineEmits<{
    back: [];
}>();

const router = useRouter();

function handleLogout() {
    post("api/auth/logout", {
        username: props.username,
    })
        .then(() => {
            props.logout();
            props.logoutwebsocket();
            router.push({ name: "auth" });
        })
        .catch((e) => {
            console.log(e);
        });
}
</script>

<template>
    <header
        class="flex h-16 sm:h-16 items-center justify-between border-b border-gray-200 bg-white px-3 sm:px-6"
    >
        <div class="flex items-center gap-2" v-if="friendName">
            <button
                v-if="showBack"
                class="flex items-center justify-center rounded-full pr-1.5 text-gray-500 transition-colors hover:bg-gray-100 active:bg-gray-200"
                @click="emit('back')"
            >
                <n-icon size="22"><ArrowLeft /></n-icon>
            </button>
            <span
                class="text-sm sm:text-base text-gray-400 truncate max-w-30 sm:max-w-none"
            >
                {{ friendName }}
            </span>
            <div class="hidden sm:block text-sm text-gray-400">
                / {{ messageCount }} 条消息
            </div>
        </div>
        <div v-else>
            <button
                v-if="showBack"
                class="flex items-center justify-center rounded-full pr-1.5 text-gray-500 transition-colors hover:bg-gray-100 active:bg-gray-200"
                @click="emit('back')"
            >
                <n-icon size="22"><ArrowLeft /></n-icon>
            </button>
        </div>

        <NPopconfirm
            positiveText="确定"
            negativeText="取消"
            trigger="click"
            @positive-click="handleLogout"
        >
            <template #trigger>
                <div
                    class="flex cursor-pointer items-center gap-2 rounded-full border border-[#4a90d950] bg-[#4a90d920] pr-3"
                >
                    <img
                        class="h-8 w-8 rounded-full bg-[#4a90d9]"
                        :src="avatar"
                        alt="avatar"
                    />
                    <span class="mt-0.75 font-semibold text-[#4a90d9]">{{
                        nickname
                    }}</span>
                </div>
            </template>
            确定退出登录？
        </NPopconfirm>
    </header>
</template>
