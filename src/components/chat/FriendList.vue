<script setup lang="ts">
import {
    NButton,
    NIcon,
    NDrawer,
    NDrawerContent,
    NInput,
    NSpin,
    useMessage,
} from "naive-ui";
import { Plus, Search, UserPlus, User, X } from "@vicons/tabler";
import { ref, watch, onMounted, onUnmounted } from "vue";
import type { UserInfo } from "@/stores/auth";
import { ApiError, get, post } from "@/utils/request";

export interface Friend {
    id: number;
    username: string;
    nickname: string;
    avatar: string;
    status: number;
}

const props = defineProps<{
    friends: Friend[];
    activeId: number;
    selfId: number;
}>();

const showDrawer = ref(false);
const searchQuery = ref("");

const emit = defineEmits<{
    select: [id: number];
}>();

const message = useMessage();

// ── 响应式宽度 ──
const drawerWidth = ref(256);
function updateDrawerWidth() {
    if (window.innerWidth < 450) {
        drawerWidth.value = window.innerWidth;
    }
}
onMounted(() => {
    updateDrawerWidth();
    window.addEventListener("resize", updateDrawerWidth);
});
onUnmounted(() => {
    window.removeEventListener("resize", updateDrawerWidth);
});

// ── 搜索好友 ──
const searchResults = ref<UserInfo[]>([]);
const searching = ref(false);

let searchTimer: ReturnType<typeof setTimeout> | null = null;

watch(searchQuery, (val) => {
    const q = val.trim();
    if (!q) {
        searchResults.value = [];
        return;
    }

    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(async () => {
        searching.value = true;
        try {
            const res = await get<UserInfo[]>("/api/friends/search", {
                nickname: q,
            });
            searchResults.value = res.filter(
                (user) => user.id !== props.selfId,
            );
        } catch {
            searchResults.value = [];
        } finally {
            searching.value = false;
        }
    }, 300);
});

async function addFriend(userId: number) {
    try {
        const recordId = await post("/api/friends/request", {
            fromUserId: props.selfId,
            toUserId: userId,
        });
        searchQuery.value = "";
        showDrawer.value = false;
        message.success("好友申请已发送");
        searchResults.value = searchResults.value.filter(
            (u) => u.id !== userId,
        );
    } catch (e: unknown) {
        message.error(e instanceof ApiError ? e.message : "请求失败");
    }
}
</script>

<template>
    <div class="flex w-full md:w-64 flex-col border-r border-gray-200 bg-white">
        <!-- 标题 -->
        <div
            class="flex items-center h-14 sm:h-16 justify-between border-b border-gray-200 px-4 sm:px-3"
        >
            <div class="flex items-center gap-3">
                <img class="h-7 w-7 sm:h-8 sm:w-8" src="/chat.png" alt="Logo" />
                <h1 class="text-base sm:text-lg font-semibold text-gray-800">
                    Simple Chat
                </h1>
            </div>
            <n-button
                secondary
                @click="showDrawer = true"
                size="small"
                circle
                type="success"
            >
                <template #icon>
                    <n-icon size="16"><Plus /></n-icon>
                </template>
            </n-button>
        </div>

        <!-- 好友列表 -->
        <div class="flex-1 overflow-y-auto">
            <button
                v-for="friend in friends"
                v-if="friends.length !== 0"
                :key="friend.id"
                class="flex w-full items-center gap-3 px-4 sm:px-3 py-3 sm:py-3 text-left transition-colors hover:bg-gray-50 active:bg-gray-100"
                :class="friend.id === activeId ? 'bg-[#4a90d920]!' : ''"
                @click="emit('select', friend.id)"
            >
                <div class="relative shrink-0">
                    <img
                        class="flex h-10 w-10 items-center justify-center rounded-full text-base"
                        :class="
                            friend.id === activeId
                                ? 'bg-[#4a90d9] text-white'
                                : 'bg-gray-100 text-gray-600'
                        "
                        :src="`/icons/${friend.id % 5}.png`"
                        alt=""
                    />
                    <div
                        v-if="friend.status === 1"
                        class="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-400"
                    ></div>
                </div>
                <div class="min-w-0 flex-1">
                    <p
                        class="truncate text-sm font-medium"
                        :class="
                            friend.id === activeId
                                ? 'text-[#4a90d9]'
                                : 'text-gray-700'
                        "
                    >
                        {{ friend.nickname }}
                    </p>
                    <p class="truncate text-xs text-gray-400">
                        {{ friend.status === 1 ? "在线" : "离线" }}
                    </p>
                </div>
            </button>
            <p v-else class="mt-6 text-center text-gray-400">
                当前好友列表为空
            </p>
        </div>

        <!-- 搜索好友抽屉 -->
        <n-drawer
            autoFocus
            v-model:show="showDrawer"
            :width="drawerWidth"
            :height="drawerWidth"
            :placement="drawerWidth === 256 ? 'left' : 'bottom'"
            v-on:afterLeave="() => (searchQuery = '')"
            style="border-radius: 0px"
        >
            <n-drawer-content body-content-style="padding:0px;">
                <div
                    class="h-14 sm:h-16 mb-3 items-center px-4 sm:px-3 flex justify-between border-b border-gray-200"
                >
                    <div class="flex items-center gap-3">
                        <img
                            class="h-7 w-7 sm:h-8 sm:w-8"
                            src="/addF.png"
                            alt="Logo"
                        />
                        <h1
                            class="text-base sm:text-lg font-semibold text-gray-800"
                        >
                            Add Friends
                        </h1>
                    </div>

                    <n-button
                        secondary
                        @click="showDrawer = false"
                        size="small"
                        circle
                        type="error"
                    >
                        <template #icon>
                            <n-icon size="16"><X /></n-icon>
                        </template>
                    </n-button>
                </div>
                <div class="flex flex-col gap-4 px-4 sm:px-3">
                    <!-- 搜索框 -->
                    <n-input
                        v-model:value="searchQuery"
                        placeholder="Enter Nickname..."
                        clearable
                        size="large"
                    >
                        <template #prefix>
                            <n-icon class="pr-5"><Search /></n-icon>
                        </template>
                    </n-input>

                    <!-- 提示 -->
                    <p
                        v-if="!searchQuery.trim()"
                        class="py-8 text-center text-sm text-gray-400"
                    >
                        输入昵称查找你要找的人
                    </p>

                    <!-- 加载中 -->
                    <div v-else-if="searching" class="flex justify-center py-8">
                        <n-spin size="small" />
                    </div>

                    <!-- 无结果 -->
                    <p
                        v-else-if="searchResults.length === 0"
                        class="py-8 text-center text-sm text-gray-400"
                    >
                        没有找到匹配的用户
                    </p>

                    <!-- 搜索结果 -->
                    <div v-else class="flex flex-col gap-1">
                        <div
                            v-for="user in searchResults"
                            :key="user.id"
                            class="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-50"
                        >
                            <img
                                class="h-10 w-10 shrink-0 rounded-full bg-gray-100"
                                :src="`/icons/${user.id % 5}.png`"
                                alt=""
                            />
                            <span
                                class="flex-1 text-sm font-medium text-gray-700"
                            >
                                {{ user.nickname }}
                            </span>
                            <n-button
                                size="small"
                                type="primary"
                                v-if="
                                    friends.every(
                                        (friendInfo) =>
                                            friendInfo.id !== user.id,
                                    )
                                "
                                @click="addFriend(user.id)"
                            >
                                <template #icon>
                                    <n-icon><UserPlus /></n-icon>
                                </template>
                                添加
                            </n-button>
                            <n-button size="small" type="info" v-else>
                                <template #icon>
                                    <n-icon><User /></n-icon>
                                </template>
                                好友
                            </n-button>
                        </div>
                    </div>
                </div>
            </n-drawer-content>
        </n-drawer>
    </div>
</template>
