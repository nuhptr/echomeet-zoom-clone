<script setup lang="ts">
import { ref } from "vue";
import { useDashboardActions } from "@viewmodels/use-dashboard-actions";
import AppAnnouncementBar from "@views/components/app-announcement-bar.vue";
import AppNavbar from "@views/components/app-navbar.vue";
import AppSidebar from "@views/components/app-sidebar.vue";
import DashboardActionModal from "@views/components/dashboard-action-modal.vue";

const isMobileMenuOpen = ref<boolean>(false);
const dashboard = useDashboardActions();
</script>

<template>
  <div class="min-h-screen bg-vela-canvas text-vela-text">
    <AppAnnouncementBar @start-quick-call="dashboard.openModal('instant')" />
    <AppNavbar @toggle-mobile-menu="isMobileMenuOpen = !isMobileMenuOpen" />
    <AppSidebar :is-mobile-open="isMobileMenuOpen" @close-mobile="isMobileMenuOpen = false" />

    <main class="max-container px-5 py-6 lg:px-8">
      <slot />
    </main>

    <DashboardActionModal />
  </div>
</template>
