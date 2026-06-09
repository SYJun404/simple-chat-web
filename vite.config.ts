import { fileURLToPath, URL } from "node:url";

import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import vueDevTools from "vite-plugin-vue-devtools";

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd());

    return {
        plugins: [vue(), tailwindcss(), vueDevTools()],
        resolve: {
            alias: {
                "@": fileURLToPath(new URL("./src", import.meta.url)),
            },
        },
        server: {
            host: "0.0.0.0", // 允许局域网内其他设备访问
            port: 5173, // 前端开发端口
            proxy: {
                // 匹配所有以 /api 开头的请求
                [env.VITE_APP_BASE_API]: {
                    target: "http://localhost:8080", // Spring Boot 后端地址
                    changeOrigin: true, // 支持跨域
                    rewrite: (path) => path.replace(/^\/api/, ""), // 重写路径：去掉路径中的 /api
                },
            },
        },
    };
});
