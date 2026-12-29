<script setup lang="ts">
import { CLERK_AUTH_APPEARANCE } from "@utils/clerk-appearance";

definePageMeta({ layout: "auth" });
</script>

<template>
  <SignUp
    routing="path"
    path="/sign-up"
    sign-in-url="/sign-in"
    :appearance="CLERK_AUTH_APPEARANCE"
  />
</template>
