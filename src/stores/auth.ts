import { ref, computed } from "vue";
import { defineStore } from "pinia";

export interface UserInfo {
    id: number;
    username: string;
    nickname: string;
    avatar: string;
    status: number;
}

const STORAGE_KEY = "simple-chat-auth";

function load(): { user: UserInfo | null } {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
    } catch {
        console.log("初始化失败");
    }
    return { user: null };
}

function save(user: UserInfo | null) {
    if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ user }));
    } else {
        localStorage.removeItem(STORAGE_KEY);
    }
}

export const useAuthStore = defineStore("auth", () => {
    const saved = load();

    const user = ref<UserInfo | null>(saved.user);

    const isLoggedIn = computed(() => user.value !== null);

    function setUser(userInfo: UserInfo, userToken?: string) {
        user.value = userInfo;
        save(user.value);
    }

    function logout() {
        user.value = null;
        save(null);
    }

    return { user, isLoggedIn, setUser, logout };
});
