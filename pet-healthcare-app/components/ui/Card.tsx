/**
 * Card Component - Modern Design System
 * Clean, consistent cards with proper shadows
 */

import { Theme } from "@/constants/Theme";
import React from "react";
import { StyleSheet, View, type ViewProps, type ViewStyle } from "react-native";

interface CardProps extends ViewProps {
  variant?: "default" | "outlined" | "elevated" | "filled";
  padding?: "none" | "sm" | "md" | "lg";
  children: React.ReactNode;
}

export function Card({
  variant = "elevated",
  padding = "md",
  children,
  style,
  ...props
}: CardProps) {
  const getVariantStyles = (): ViewStyle => {
    switch (variant) {
      case "outlined":
        return {
          borderWidth: 1,
          borderColor: Theme.colors.border,
          ...Theme.shadows.sm,
        };
      case "elevated":
        return Theme.shadows.lg;
      case "filled":
        return {
          backgroundColor: Theme.colors.surfaceSecondary,
        };
      case "default":
      default:
        return Theme.shadows.sm;
    }
  };

  const getPaddingValue = (): number => {
    switch (padding) {
      case "none":
        return 0;
      case "sm":
        return Theme.spacing.md;
      case "md":
        return Theme.spacing.base;
      case "lg":
        return Theme.spacing.xl;
      default:
        return Theme.spacing.base;
    }
  };

  return (
    <View
      style={[
        styles.base,
        getVariantStyles(),
        { padding: getPaddingValue() },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.xl,
  },
});

export default Card;
