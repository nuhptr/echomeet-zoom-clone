const AUTH_FONT_STACK =
  '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter Variable", "Inter", system-ui, sans-serif';

/**
 * Shared AlignUI Cryptocurrency appearance theme for Clerk `<SignIn />` and `<SignUp />`
 * so auth widgets inherit SF Pro / Inter Variable typography and emerald accents.
 */
export const CLERK_AUTH_APPEARANCE = {
  variables: {
    fontFamily: AUTH_FONT_STACK,
    fontFamilyButtons: AUTH_FONT_STACK,
    colorPrimary: "#1fc16b",
    colorText: "#171717",
    colorTextSecondary: "#5c5c5c",
    colorBackground: "#ffffff",
    colorInputBackground: "#ffffff",
    colorInputText: "#171717",
    borderRadius: "0.75rem",
  },
  elements: {
    card: "shadow-xs border border-[#ebebeb] rounded-2xl",
    headerTitle: "tracking-tight font-semibold text-[#171717]",
    headerSubtitle: "text-[#5c5c5c]",
    socialButtonsBlockButton: "border-[#ebebeb] hover:bg-[#f7f7f7] rounded-full shadow-none",
    formFieldInput: "border-[#ebebeb] rounded-xl shadow-none focus:border-[#1fc16b]",
    formButtonPrimary: "rounded-full shadow-none font-medium hover:bg-[#17a359]",
  },
};
