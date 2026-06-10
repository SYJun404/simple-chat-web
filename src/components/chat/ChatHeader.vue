<script setup lang="ts">
import { post } from "@/utils/request";
import { NPopconfirm } from "naive-ui";
import { useRouter } from "vue-router";

const props = defineProps<{
    friendName: string;
    messageCount: number;
    nickname: string;
    username: string;
    avatar: string;
    logout: () => void;
    logoutwebsocket: () => void;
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
        class="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6"
    >
        <div class="flex items-center" v-if="friendName">
            <span class="text-sm text-gray-400">{{ friendName }} </span>
            <div class="text-sm text-gray-400">
                &nbsp;/ {{ messageCount }} 条消息
            </div>
        </div>
        <div v-else></div>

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
