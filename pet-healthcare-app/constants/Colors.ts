/**
 * Design System - Color Tokens
 * Pet Healthcare App - Warm & Friendly Theme
 *
 * These colors are also defined in tailwind.config.js for use with className.
 * Use this file when you need to pass colors as props (e.g., to icons, statusBar, etc.)
 */

export const Colors = {
  // Brand Colors
  primary: "#FF6B35",
  primaryLight: "#FF8557",
  primaryDark: "#E55A28",

  // Background Colors
  background: "#F8F9FA",
  backgroundLight: "#FFFFFF",
  backgroundCard: "#FFFFFF",

  // Text Colors
  textPrimary: "#1A1A1A",
  textSecondary: "#6B7280",
  textTertiary: "#9CA3AF",

  // Border & Divider Colors
  border: "#E5E7EB",
  borderLight: "#F3F4F6",

  // Input Colors
  input: "#F9FAFB",
  inputBorder: "#E5E7EB",
  inputPlaceholder: "#9CA3AF",

  // Legacy palette (deprecated - use tokens above)
  light: {
    // Primary - Medical Trust
    primary: {
      50: "#f0f9ff",
      100: "#e0f2fe",
      200: "#bae6fd",
      300: "#7dd3fc",
      400: "#38bdf8",
      500: "#0ea5e9",
      600: "#0284c7",
      700: "#0369a1",
      800: "#075985",
      900: "#0c4a6e",
    },

    // Secondary - Pet Friendly
    secondary: {
      50: "#fef3c7",
      100: "#fef3c7",
      200: "#fde68a",
      300: "#fcd34d",
      400: "#fbbf24",
      500: "#f59e0b",
      600: "#d97706",
      700: "#b45309",
      800: "#92400e",
      900: "#78350f",
    },

    // Success
    success: {
      50: "#f0fdf4",
      100: "#dcfce7",
      500: "#10b981",
      600: "#059669",
      700: "#047857",
    },

    // Error
    error: {
      50: "#fef2f2",
      100: "#fee2e2",
      500: "#ef4444",
      600: "#dc2626",
      700: "#b91c1c",
    },

    // Warning
    warning: {
      50: "#fffbeb",
      100: "#fef3c7",
      500: "#f59e0b",
      600: "#d97706",
    },

    // Info
    info: {
      50: "#eff6ff",
      100: "#dbeafe",
      500: "#3b82f6",
      600: "#2563eb",
    },

    // Gray Scale
    gray: {
      50: "#f9fafb",
      100: "#f3f4f6",
      200: "#e5e7eb",
      300: "#d1d5db",
      400: "#9ca3af",
      500: "#6b7280",
      600: "#4b5563",
      700: "#374151",
      800: "#1f2937",
      900: "#111827",
    },

    // Semantic Colors
    text: "#111827",
    textSecondary: "#6b7280",
    background: "#ffffff",
    backgroundSecondary: "#f9fafb",
    border: "#e5e7eb",
    card: "#ffffff",
    notification: "#ef4444",

    // Legacy (for compatibility)
    tint: "#0ea5e9",
    tabIconDefault: "#9ca3af",
    tabIconSelected: "#0ea5e9",
  },

  dark: {
    // Primary
    primary: {
      50: "#0c4a6e",
      100: "#075985",
      200: "#0369a1",
      300: "#0284c7",
      400: "#0ea5e9",
      500: "#38bdf8",
      600: "#7dd3fc",
      700: "#bae6fd",
      800: "#e0f2fe",
      900: "#f0f9ff",
    },

    // Secondary
    secondary: {
      50: "#78350f",
      100: "#92400e",
      200: "#b45309",
      300: "#d97706",
      400: "#f59e0b",
      500: "#fbbf24",
      600: "#fcd34d",
      700: "#fde68a",
      800: "#fef3c7",
      900: "#fef3c7",
    },

    // Success
    success: {
      50: "#047857",
      100: "#059669",
      500: "#10b981",
      600: "#34d399",
      700: "#6ee7b7",
    },

    // Error
    error: {
      50: "#b91c1c",
      100: "#dc2626",
      500: "#ef4444",
      600: "#f87171",
      700: "#fca5a5",
    },

    // Warning
    warning: {
      50: "#b45309",
      100: "#d97706",
      500: "#f59e0b",
      600: "#fbbf24",
    },

    // Info
    info: {
      50: "#1e40af",
      100: "#2563eb",
      500: "#3b82f6",
      600: "#60a5fa",
    },

    // Gray Scale
    gray: {
      50: "#111827",
      100: "#1f2937",
      200: "#374151",
      300: "#4b5563",
      400: "#6b7280",
      500: "#9ca3af",
      600: "#d1d5db",
      700: "#e5e7eb",
      800: "#f3f4f6",
      900: "#f9fafb",
    },

    // Semantic Colors
    text: "#f9fafb",
    textSecondary: "#9ca3af",
    background: "#111827",
    backgroundSecondary: "#1f2937",
    border: "#374151",
    card: "#1f2937",
    notification: "#ef4444",

    // Legacy (for compatibility)
    tint: "#38bdf8",
    tabIconDefault: "#6b7280",
    tabIconSelected: "#38bdf8",
  },
};

export default Colors;
