<script setup lang="ts">
import {
    NButton,
    NIcon,
    NDrawer,
    NDrawerContent,
    NInput,
    useMessage,
} from "naive-ui";
import { Plus, Search, UserPlus, X } from "@vicons/tabler";
import { ref, computed } from "vue";

export interface Friend {
    id: number;
    name: string;
    avatar: string;
    online: boolean;
}

defineProps<{
    friends: Friend[];
    activeId: number;
}>();

const showDrawer = ref(false);
const searchQuery = ref("");

const emit = defineEmits<{
    select: [id: number];
}>();

const message = useMessage();

// ── 模拟可搜索的用户池 ──
const searchableUsers = [
    { id: 10, name: "张三", avatar: "👨" },
    { id: 11, name: "李四", avatar: "👩" },
    { id: 12, name: "王五", avatar: "🧑" },
    { id: 13, name: "赵六", avatar: "👦" },
    { id: 14, name: "孙七", avatar: "👧" },
    { id: 15, name: "测试员", avatar: "🧪" },
    { id: 16, name: "开发者", avatar: "💻" },
    { id: 17, name: "设计师", avatar: "🎨" },
];

const searchResults = computed(() => {
    const q = searchQuery.value.trim().toLowerCase();
    if (!q) return [];
    return searchableUsers.filter((u) => u.name.toLowerCase().includes(q));
});

function addFriend(userId: number) {
    // 模拟添加好友
    const user = searchableUsers.find((u) => u.id === userId);
    if (user) {
        message.success(`已发送好友申请给 ${user.name}`);
    }
}
</script>

<template>
    <div class="flex w-60 flex-col border-r border-gray-200 bg-white">
        <!-- 标题 -->
        <div
            class="flex items-center justify-between border-b border-gray-100 px-6 py-2"
        >
            <h2
                class="text-sm font-semibold uppercase tracking-wider text-gray-500"
            >
                联系人
            </h2>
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
                :key="friend.id"
                class="flex w-full items-center gap-3 px-6 py-3 text-left transition-colors hover:bg-gray-50"
                :class="friend.id === activeId ? 'bg-[#4a90d920]!' : ''"
                @click="emit('select', friend.id)"
            >
                <div class="relative shrink-0">
                    <div
                        class="flex h-10 w-10 items-center justify-center rounded-full text-base"
                        :class="
                            friend.id === activeId
                                ? 'bg-[#4a90d9] text-white'
                                : 'bg-gray-100 text-gray-600'
                        "
                    >
                        {{ friend.avatar }}
                    </div>
                    <div
                        v-if="friend.online"
                        class="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-400"
                    ></div>
                </div>
                <div class="min-w-0 flex-1">
                    <p
                        class="truncate text-sm font-medium"
                        :class="
                            friend.id === activeId
                                ? 'text-indigo-700'
                                : 'text-gray-700'
                        "
                    >
                        {{ friend.name }}
                    </p>
                    <p class="truncate text-xs text-gray-400">
                        {{ friend.online ? "在线" : "离线" }}
                    </p>
                </div>
            </button>
        </div>

        <!-- 搜索好友抽屉 -->
        <n-drawer
            autoFocus
            v-model:show="showDrawer"
            :width="360"
            placement="left"
        >
            <n-drawer-content title="搜索好友">
                <div class="flex flex-col gap-4">
                    <!-- 搜索框 -->
                    <n-input
                        v-model:value="searchQuery"
                        placeholder="输入昵称搜索用户..."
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
                            <div
                                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-base text-gray-600"
                            >
                                {{ user.avatar }}
                            </div>
                            <span
                                class="flex-1 text-sm font-medium text-gray-700"
                            >
                                {{ user.name }}
                            </span>
                            <n-button
                                size="small"
                                type="primary"
                                @click="addFriend(user.id)"
                            >
                                <template #icon>
                                    <n-icon><UserPlus /></n-icon>
                                </template>
                                添加
                            </n-button>
                        </div>
                    </div>
                </div>
            </n-drawer-content>
        </n-drawer>
    </div>
</template>
