const PROTECTED_PREFIXES = ["/upcoming", "/previous", "/recordings", "/personal-room", "/meeting"];

/**
 * Global Nuxt route middleware that redirects unauthenticated visitors away
 * from protected meeting pages to `/sign-in` without triggering 401 API errors.
 */
export default defineNuxtRouteMiddleware((targetRoute) => {
  const { isLoaded, isSignedIn } = useAuth();
  const isProtectedRoute = PROTECTED_PREFIXES.some(
    (prefix) => targetRoute.path === prefix || targetRoute.path.startsWith(`${prefix}/`),
  );

  if (!isProtectedRoute) return;
  if (import.meta.client && !isLoaded.value) return;

  if (!isSignedIn.value) {
    return navigateTo("/sign-in");
  }
});
