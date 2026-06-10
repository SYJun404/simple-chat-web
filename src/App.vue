<script setup lang="ts">
import { NMessageProvider, NNotificationProvider } from "naive-ui";
</script>

<template>
    <NNotificationProvider>
        <NMessageProvider>
            <router-view />
        </NMessageProvider>
    </NNotificationProvider>
</template>
