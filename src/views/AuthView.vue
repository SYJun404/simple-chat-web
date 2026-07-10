<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import {
    NCard,
    NButton,
    NInput,
    NForm,
    NFormItem,
    NTabPane,
    NTabs,
    useMessage,
    type FormInst,
    type FormRules,
} from "naive-ui";
import { ApiError, post } from "../utils/request";
import { useAuthStore } from "../stores/auth";
import type { UserInfo } from "../stores/auth";

const router = useRouter();
const message = useMessage();
const auth = useAuthStore();

const activeTab = ref<"login" | "register">("login");

const loginModel = ref({ username: "", password: "" });
const registerModel = ref({
    username: "",
    nickname: "",
    password: "",
    confirmPassword: "",
});

const loginFormRef = ref<FormInst | null>(null);
const registerFormRef = ref<FormInst | null>(null);

const loading = ref(false);

const loginRules: FormRules = {
    username: [
        { required: true, message: "请输入账号", trigger: "blur" },
        { type: "string", message: "账号格式不正确", trigger: "blur" },
    ],
    password: [
        { required: true, message: "请输入密码", trigger: "blur" },
        { min: 1, message: "密码至少 6 位", trigger: "blur" },
    ],
};

const registerRules: FormRules = {
    username: [
        { required: true, message: "输入你的账号", trigger: "blur" },
        { min: 2, max: 20, message: "用户名长度 2~20 位", trigger: "blur" },
    ],
    nickname: [
        { required: true, message: "输入你的昵称", trigger: "blur" },
        { min: 2, max: 20, message: "昵称长度 2~20 位", trigger: "blur" },
    ],
    password: [
        { required: true, message: "请输入密码", trigger: "blur" },
        { min: 6, message: "密码至少 6 位", trigger: "blur" },
    ],
    confirmPassword: [
        { required: true, message: "请确认密码", trigger: "blur" },
        {
            validator: (_rule, value: string) => {
                if (value !== registerModel.value.password) {
                    return new Error("两次密码不一致");
                }
                return true;
            },
            trigger: "blur",
        },
    ],
};

function handleLogin(e: MouseEvent) {
    e.preventDefault();
    loginFormRef.value?.validate(async (errors) => {
        if (errors) return;
        loading.value = true;

        try {
            const res = await post<UserInfo>("/api/auth/login", {
                username: loginModel.value.username,
                password: loginModel.value.password,
            });

            auth.setUser(res);
            message.success("登录成功");
            router.push({ name: "chat" });
        } catch (e: unknown) {
            message.error(e instanceof ApiError ? e.message : "请求失败");
        } finally {
            loading.value = false;
        }
    });
}

function handleRegister(e: MouseEvent) {
    e.preventDefault();
    registerFormRef.value?.validate(async (errors) => {
        if (errors) return;
        loading.value = true;

        try {
            const res = await post<UserInfo>("/api/auth/register", {
                username: registerModel.value.username,
                nickname: registerModel.value.nickname,
                password: registerModel.value.password,
            });
            auth.setUser(res);
            message.success("注册成功");
            activeTab.value = "login";
            registerModel.value = {
                nickname: "",
                username: "",
                password: "",
                confirmPassword: "",
            };
            router.push({ name: "chat" });
        } catch (e: unknown) {
            message.error(e instanceof ApiError ? e.message : "请求失败");
        } finally {
            loading.value = false;
        }
    });
}

const windowWidth = ref(window.innerWidth);

function onResize() {
    windowWidth.value = window.innerWidth;
}

window.addEventListener("resize", onResize);

function switchTab() {
    loginFormRef.value?.restoreValidation();
    registerFormRef.value?.restoreValidation();
}
</script>

<template>
    <div
        class="flex min-h-dvh items-center justify-center bg-linear-to-br from-sky-50 via-white to-indigo-50 px-4"
    >
        <NCard
            class="w-full max-w-md shadow-2xl! shadow-indigo-200/50!"
            :bordered="false"
            size="large"
            :style="{ padding: windowWidth <= 480 ? '10px 12px' : '12px 16px' }"
        >
            <!-- Logo -->
            <div class="mb-4 sm:mb-6 text-center">
                <div class="flex justify-center items-center w-full">
                    <img
                        class="h-11 w-11 sm:h-14 sm:w-14"
                        src="/public/chat.png"
                        alt="Logo"
                    />
                </div>
                <h1
                    class="text-base sm:text-lg mt-1.5 sm:mt-2 font-bold text-gray-800"
                >
                    Simple Chat
                </h1>
                <p
                    class="mt-0.5 sm:mt-1 text-xs sm:text-sm font-bold text-gray-300"
                >
                    Developed By SYJun
                </p>
            </div>

            <!-- Tabs -->
            <NTabs
                v-model:value="activeTab"
                type="segment"
                animated
                justify-content="space-evenly"
                @update:value="switchTab"
                :pane-style="
                    windowWidth <= 480
                        ? 'padding:0px; padding-top:16px; box-sizing: border-box;'
                        : 'padding:4px; padding-top:20px; box-sizing: border-box;'
                "
            >
                <!-- 登录选项卡 -->
                <NTabPane name="login" tab="Login">
                    <NForm
                        ref="loginFormRef"
                        :model="loginModel"
                        :rules="loginRules"
                        label-placement="top"
                        size="large"
                        class="mt-2"
                        @keydown.enter.prevent="handleLogin"
                    >
                        <NFormItem label="账号" path="username">
                            <NInput
                                v-model:value="loginModel.username"
                                placeholder="你的账号"
                                clearable
                            />
                        </NFormItem>
                        <NFormItem label="密码" path="password">
                            <NInput
                                v-model:value="loginModel.password"
                                type="password"
                                placeholder="输入密码"
                                show-password-on="click"
                                clearable
                            />
                        </NFormItem>
                        <NButton
                            type="primary"
                            size="large"
                            block
                            :loading="loading"
                            @click="handleLogin"
                        >
                            登 录
                        </NButton>
                    </NForm>
                </NTabPane>

                <!-- 注册选项卡 -->
                <NTabPane name="register" tab="Register">
                    <NForm
                        ref="registerFormRef"
                        :model="registerModel"
                        :rules="registerRules"
                        label-placement="top"
                        size="large"
                        class="mt-2"
                        @keydown.enter.prevent="handleRegister"
                    >
                        <NFormItem label="账号" path="username">
                            <NInput
                                v-model:value="registerModel.username"
                                placeholder="输入你的账号"
                                clearable
                            />
                        </NFormItem>

                        <NFormItem label="昵称" path="nickname">
                            <NInput
                                v-model:value="registerModel.nickname"
                                placeholder="输入你的昵称"
                                clearable
                            />
                        </NFormItem>
                        <NFormItem label="密码" path="password">
                            <NInput
                                v-model:value="registerModel.password"
                                type="password"
                                placeholder="至少 6 位密码"
                                show-password-on="click"
                                clearable
                            />
                        </NFormItem>
                        <NFormItem label="确认密码" path="confirmPassword">
                            <NInput
                                v-model:value="registerModel.confirmPassword"
                                type="password"
                                placeholder="再次输入密码"
                                show-password-on="click"
                                clearable
                            />
                        </NFormItem>
                        <NButton
                            type="primary"
                            size="large"
                            block
                            :loading="loading"
                            @click="handleRegister"
                        >
                            注 册
                        </NButton>
                    </NForm>
                </NTabPane>
            </NTabs>
        </NCard>
    </div>
</template>
