import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: "/",
            redirect: "/auth",
        },
        {
            path: "/auth",
            name: "auth",
            meta: { guestOnly: true },
            component: () => import("@/views/AuthView.vue"),
        },
        {
            path: "/chat",
            name: "chat",
            meta: { requiresAuth: true },
            component: () => import("@/views/ChatView.vue"),
        },
    ],
});

router.beforeEach((to) => {
    const auth = useAuthStore();

    if (to.meta.requiresAuth && !auth.isLoggedIn) {
        return { name: "auth" };
    }

    if (to.meta.guestOnly && auth.isLoggedIn) {
        return { name: "chat" };
    }

    return true;
});

export default router;
