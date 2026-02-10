/**
 * Badge Component - Modern Design System
 * Small status indicators and labels
 */

import { Theme } from "@/constants/Theme";
import React from "react";
import { StyleSheet, Text, View, type ViewProps } from "react-native";

type BadgeVariant =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "error"
  | "info";
type BadgeSize = "sm" | "md" | "lg";

interface BadgeProps extends ViewProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
}

const VARIANT_STYLES: Record<BadgeVariant, { bg: string; text: string }> = {
  default: {
    bg: Theme.colors.surfaceSecondary,
    text: Theme.colors.textSecondary,
  },
  primary: { bg: Theme.colors.primary + "20", text: Theme.colors.primary },
  success: { bg: Theme.colors.successLight, text: Theme.colors.success },
  warning: { bg: Theme.colors.warningLight, text: Theme.colors.warning },
  error: { bg: Theme.colors.errorLight, text: Theme.colors.error },
  info: { bg: Theme.colors.infoLight, text: Theme.colors.info },
};

const SIZE_STYLES: Record<
  BadgeSize,
  { paddingH: number; paddingV: number; fontSize: number; radius: number }
> = {
  sm: {
    paddingH: 8,
    paddingV: 2,
    fontSize: Theme.typography.size.xs,
    radius: Theme.radius.xs,
  },
  md: {
    paddingH: 10,
    paddingV: 4,
    fontSize: Theme.typography.size.sm,
    radius: Theme.radius.sm,
  },
  lg: {
    paddingH: 12,
    paddingV: 6,
    fontSize: Theme.typography.size.base,
    radius: Theme.radius.md,
  },
};

export function Badge({
  variant = "default",
  size = "md",
  children,
  style,
  ...props
}: BadgeProps) {
  const variantStyle = VARIANT_STYLES[variant];
  const sizeStyle = SIZE_STYLES[size];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: variantStyle.bg,
          paddingHorizontal: sizeStyle.paddingH,
          paddingVertical: sizeStyle.paddingV,
          borderRadius: sizeStyle.radius,
        },
        style,
      ]}
      {...props}
    >
      <Text
        style={[
          styles.text,
          {
            color: variantStyle.text,
            fontSize: sizeStyle.fontSize,
          },
        ]}
      >
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "flex-start",
  },
  text: {
    fontWeight: Theme.typography.weight.semibold,
  },
});

export default Badge;
