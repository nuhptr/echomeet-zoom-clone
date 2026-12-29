<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import { Menu, Search, Video, X } from "lucide-vue-next";
import { useMeetingCatalogStore } from "@stores/meeting-catalog";
import { cn } from "@utils/cn";

const emit = defineEmits<{ toggleMobileMenu: [] }>();
const currentRoute = useRoute();
const { user } = useUser();
const { searchQuery } = storeToRefs(useMeetingCatalogStore());
const searchInput = ref<HTMLInputElement | null>(null);

const handleGlobalKeydown = (keyboardEvent: KeyboardEvent): void => {
  if (keyboardEvent.key !== "/") return;
  const target = keyboardEvent.target as HTMLElement | null;
  if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable) {
    return;
  }
  keyboardEvent.preventDefault();
  searchInput.value?.focus();
};

const handleSearchEscape = (): void => {
  searchQuery.value = "";
  searchInput.value?.blur();
};

onMounted(() => window.addEventListener("keydown", handleGlobalKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", handleGlobalKeydown));

const navItems = [
  { label: "Overview", routePath: "/" },
  { label: "Upcoming", routePath: "/upcoming" },
  { label: "Previous", routePath: "/previous" },
  { label: "Recordings", routePath: "/recordings" },
];

const isRouteActive = (routePath: string): boolean =>
  routePath === "/" ? currentRoute.path === "/" : currentRoute.path.startsWith(routePath);

const shortRoomHandle = computed<string>(() => {
  const userId = user.value?.id;
  if (!userId) return "personal-room";
  return `${userId.slice(0, 6)}...${userId.slice(-4)}`;
});
</script>

<template>
  <header
    class="sticky top-0 z-30 w-full border-b border-vela-border bg-vela-surface/95 backdrop-blur-xs"
  >
    <div class="max-container flex-between h-16 gap-4 px-5 lg:px-8">
      <div class="flex items-center gap-6">
        <NuxtLink to="/" class="flex items-center gap-2">
          <div class="flex-center size-8 rounded-full bg-vela-primary text-white">
            <Video class="size-4" />
          </div>
          <span class="text-sm font-semibold tracking-tight text-vela-text">VelaMeet</span>
        </NuxtLink>

        <nav aria-label="Primary navigation" class="hidden items-center gap-1 md:flex">
          <NuxtLink
            v-for="item in navItems"
            :key="item.routePath"
            :to="item.routePath"
            :class="
              cn(
                'rounded-full px-3.5 py-1.5 text-sm transition-colors',
                isRouteActive(item.routePath)
                  ? 'bg-vela-surface-elevated font-medium text-vela-text'
                  : 'text-vela-text-muted hover:text-vela-text',
              )
            "
          >
            {{ item.label }}
          </NuxtLink>
        </nav>
      </div>

      <div class="hidden max-w-sm flex-1 md:block">
        <label class="relative flex items-center">
          <Search class="pointer-events-none absolute left-3.5 size-4 text-vela-text-subtle" />
          <input
            ref="searchInput"
            v-model="searchQuery"
            type="text"
            placeholder="Search rooms, titles, or hosts..."
            class="w-full rounded-full border border-transparent bg-vela-surface-elevated py-1.5 pr-9 pl-9 text-sm text-vela-text outline-none transition-colors placeholder:text-vela-text-subtle focus:border-vela-border focus:bg-vela-surface"
            @keydown.escape="handleSearchEscape"
          />
          <button
            v-if="searchQuery.length > 0"
            type="button"
            aria-label="Clear search"
            class="absolute right-2.5 flex size-5 cursor-pointer items-center justify-center rounded-full text-vela-text-subtle hover:text-vela-text"
            @click="searchQuery = ''"
          >
            <X class="size-3.5" />
          </button>
          <kbd
            v-else
            class="pointer-events-none absolute right-2.5 flex size-5 items-center justify-center rounded-full border border-vela-border bg-vela-surface text-[11px] text-vela-text-subtle"
          >
            /
          </kbd>
        </label>
      </div>

      <div class="flex items-center gap-2.5">
        <NuxtLink
          to="/personal-room"
          class="hidden items-center gap-2 rounded-full border border-vela-border bg-vela-surface px-3 py-1.5 font-mono text-xs text-vela-text transition-colors hover:bg-vela-surface-elevated sm:inline-flex"
        >
          <span class="size-2 rounded-full bg-vela-primary" />
          <span>{{ shortRoomHandle }}</span>
        </NuxtLink>

        <SignedIn><UserButton /></SignedIn>
        <SignedOut>
          <NuxtLink
            to="/sign-in"
            class="rounded-full bg-vela-primary px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-vela-primary-hover"
          >
            Sign In
          </NuxtLink>
        </SignedOut>

        <button
          type="button"
          aria-label="Open navigation menu"
          class="flex-center size-8 cursor-pointer rounded-full border border-vela-border text-vela-text-muted md:hidden"
          @click="emit('toggleMobileMenu')"
        >
          <Menu class="size-4" />
        </button>
      </div>
    </div>
  </header>
</template>
