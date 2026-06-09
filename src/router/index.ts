import { createRouter, createWebHistory } from "vue-router";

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
            component: () => import("@/views/AuthView.vue"),
        },
        {
            path: "/chat",
            name: "chat",
            component: () => import("@/views/ChatView.vue"),
        },
    ],
});

export default router;
