<script setup lang="ts">
import { CLERK_AUTH_APPEARANCE } from "@utils/clerk-appearance";

definePageMeta({ layout: "auth" });
</script>

<template>
  <SignIn
    routing="path"
    path="/sign-in"
    sign-up-url="/sign-up"
    :appearance="CLERK_AUTH_APPEARANCE"
  />
</template>
