/**
 * Button Component - Modern Design System
 * Consistent, beautiful buttons with proper shadows and interactions
 */

import { Theme } from "@/constants/Theme";
import React from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    type TextStyle,
    type TouchableOpacityProps,
    type ViewStyle,
} from "react-native";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends TouchableOpacityProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  children,
  style,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const getVariantStyles = (): { container: ViewStyle; text: TextStyle } => {
    switch (variant) {
      case "primary":
        return {
          container: {
            backgroundColor: Theme.colors.primary,
            ...Theme.shadows.primary,
          },
          text: {
            color: Theme.colors.textInverse,
          },
        };
      case "secondary":
        return {
          container: {
            backgroundColor: Theme.colors.secondary,
            ...Theme.shadows.md,
          },
          text: {
            color: Theme.colors.textInverse,
          },
        };
      case "outline":
        return {
          container: {
            backgroundColor: "transparent",
            borderWidth: 2,
            borderColor: Theme.colors.primary,
          },
          text: {
            color: Theme.colors.primary,
          },
        };
      case "ghost":
        return {
          container: {
            backgroundColor: Theme.colors.surfaceSecondary,
          },
          text: {
            color: Theme.colors.text,
          },
        };
      case "danger":
        return {
          container: {
            backgroundColor: Theme.colors.error,
            ...Theme.shadows.md,
          },
          text: {
            color: Theme.colors.textInverse,
          },
        };
      default:
        return {
          container: {},
          text: {},
        };
    }
  };

  const getSizeStyles = (): { container: ViewStyle; text: TextStyle } => {
    switch (size) {
      case "sm":
        return {
          container: {
            paddingHorizontal: Theme.spacing.md,
            paddingVertical: Theme.spacing.sm,
            borderRadius: Theme.radius.sm,
          },
          text: {
            fontSize: Theme.typography.size.sm,
          },
        };
      case "md":
        return {
          container: {
            paddingHorizontal: Theme.spacing.lg,
            paddingVertical: Theme.spacing.md,
            borderRadius: Theme.radius.md,
          },
          text: {
            fontSize: Theme.typography.size.base,
          },
        };
      case "lg":
        return {
          container: {
            paddingHorizontal: Theme.spacing.xl,
            paddingVertical: Theme.spacing.base,
            borderRadius: Theme.radius.lg,
          },
          text: {
            fontSize: Theme.typography.size.md,
          },
        };
      default:
        return {
          container: {},
          text: {},
        };
    }
  };

  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <TouchableOpacity
      style={[
        styles.base,
        sizeStyles.container,
        variantStyles.container,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
      disabled={isDisabled}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={
            variant === "outline" || variant === "ghost"
              ? Theme.colors.primary
              : "#fff"
          }
        />
      ) : (
        <>
          {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
          <Text style={[styles.text, sizeStyles.text, variantStyles.text]}>
            {children}
          </Text>
          {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  fullWidth: {
    width: "100%",
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontWeight: Theme.typography.weight.semibold,
  },
  leftIcon: {
    marginRight: Theme.spacing.sm,
  },
  rightIcon: {
    marginLeft: Theme.spacing.sm,
  },
});

export default Button;
