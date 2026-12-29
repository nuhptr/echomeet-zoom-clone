import { watch } from "vue";

/**
 * Watches Clerk client hydration on protected pages and redirects unauthenticated
 * visitors to `/sign-in` once session state finishes loading.
 */
export function useRequireAuth(): void {
  const { isLoaded, isSignedIn } = useAuth();

  watch(
    [isLoaded, isSignedIn],
    ([authReady, signedIn]) => {
      if (authReady && !signedIn) {
        void navigateTo("/sign-in");
      }
    },
    { immediate: true },
  );
}
