/**
 * Unified Design System - Theme Constants
 * Pet Healthcare App - Modern & Consistent Design
 */

export const Theme = {
  // ============================================
  // COLORS
  // ============================================
  colors: {
    // Brand - Primary Orange
    primary: "#FF6B35",
    primaryLight: "#FF8F65",
    primaryDark: "#E55A28",
    primaryGradient: ["#FF6B35", "#FF8F65"] as const,

    // Secondary - Warm Coral
    secondary: "#FF9F1C",
    secondaryLight: "#FFB84D",

    // Accent colors for variety
    accent: {
      blue: "#4A90D9",
      green: "#2ECC71",
      purple: "#9B59B6",
      pink: "#E91E63",
      teal: "#00BCD4",
      yellow: "#F5A623",
      orange: "#FF9500",
    },

    // Backgrounds
    background: "#FAFBFC",
    backgroundSecondary: "#F5F6F8",
    surface: "#FFFFFF",
    surfaceSecondary: "#F8F9FA",
    inputBackground: "#F8F9FA",

    // Text
    text: "#1A1D1F",
    textSecondary: "#6F767E",
    textTertiary: "#9A9FA5",
    textInverse: "#FFFFFF",

    // Borders & Dividers
    border: "#EFEFEF",
    borderLight: "#F4F4F4",
    divider: "#E8E8E8",

    // Status colors
    success: "#2ECC71",
    successLight: "#D4EDDA",
    warning: "#F59E0B",
    warningLight: "#FFF3CD",
    error: "#E74C3C",
    errorLight: "#F8D7DA",
    info: "#3498DB",
    infoLight: "#D1ECF1",

    // Overlay
    overlay: "rgba(0,0,0,0.5)",
    overlayLight: "rgba(0,0,0,0.1)",
  },

  // ============================================
  // SPACING
  // ============================================
  spacing: {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    base: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    xxxl: 40,
  },

  // ============================================
  // BORDER RADIUS
  // ============================================
  radius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    round: 9999,
    full: 9999,
  },

  // ============================================
  // SHADOWS
  // ============================================
  shadows: {
    none: {
      shadowColor: "transparent",
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    lg: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 5,
    },
    xl: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 20,
      elevation: 8,
    },
    primary: {
      shadowColor: "#FF6B35",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
  },

  // ============================================
  // TYPOGRAPHY
  // ============================================
  typography: {
    // Font sizes
    size: {
      xs: 11,
      sm: 13,
      base: 15,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      xxxl: 32,
      display: 40,
    },
    // Font weights
    weight: {
      regular: "400" as const,
      medium: "500" as const,
      semibold: "600" as const,
      bold: "700" as const,
      extrabold: "800" as const,
    },
    // Line heights
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
  },

  // ============================================
  // COMMON COMPONENT STYLES
  // ============================================
  components: {
    // Screen container
    screen: {
      flex: 1,
      backgroundColor: "#FAFBFC",
    },
    // Card base
    card: {
      backgroundColor: "#FFFFFF",
      borderRadius: 16,
      padding: 16,
    },
    // Input base
    input: {
      backgroundColor: "#F8F9FA",
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 15,
      borderWidth: 1.5,
      borderColor: "#EFEFEF",
    },
  },
};

// Export individual parts for convenience
export const { colors, spacing, radius, shadows, typography } = Theme;

export default Theme;
