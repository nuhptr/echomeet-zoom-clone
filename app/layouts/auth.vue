<script setup lang="ts">
import { Video } from "lucide-vue-next";
</script>

<template>
  <div class="flex min-h-screen flex-col bg-vela-canvas text-vela-text">
    <header class="flex-between h-16 border-b border-vela-border px-6 lg:px-10">
      <NuxtLink to="/" class="flex items-center gap-2">
        <div class="flex-center size-8 rounded-full bg-vela-primary text-white">
          <Video class="size-4" />
        </div>
        <span class="text-sm font-semibold tracking-tight text-vela-text">VelaMeet</span>
      </NuxtLink>

      <span class="font-mono text-xs text-vela-text-subtle">HD VIDEO WORKSPACE</span>
    </header>

    <main class="flex-center flex-1 px-4 py-10">
      <slot />
    </main>

    <footer class="border-t border-vela-border py-4 text-center text-xs text-vela-text-subtle">
      Secure video conferencing by VelaMeet
    </footer>
  </div>
</template>
