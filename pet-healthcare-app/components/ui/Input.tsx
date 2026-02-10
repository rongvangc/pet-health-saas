/**
 * Input Component - Modern Design System
 * Text input with label, error states, and icons
 */

import { Theme } from "@/constants/Theme";
import React, { useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    type TextInputProps,
} from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  helperText?: string;
  required?: boolean;
}

export function Input({
  label,
  error,
  leftIcon,
  rightIcon,
  onRightIconPress,
  helperText,
  required,
  style,
  ...props
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const getBorderColor = () => {
    if (error) return Theme.colors.error;
    if (isFocused) return Theme.colors.primary;
    return Theme.colors.border;
  };

  return (
    <View style={styles.wrapper}>
      {label && (
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}

      <View style={[styles.container, { borderColor: getBorderColor() }]}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={Theme.colors.textTertiary}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />

        {rightIcon && (
          <TouchableOpacity
            onPress={onRightIconPress}
            disabled={!onRightIconPress}
            style={styles.rightIcon}
          >
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
      {helperText && !error && <Text style={styles.helper}>{helperText}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Theme.spacing.base,
  },
  label: {
    fontSize: Theme.typography.size.sm,
    fontWeight: Theme.typography.weight.medium,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.sm,
  },
  required: {
    color: Theme.colors.error,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSecondary,
    borderRadius: Theme.radius.md,
    borderWidth: 1.5,
    paddingHorizontal: Theme.spacing.base,
    paddingVertical: Theme.spacing.md,
  },
  input: {
    flex: 1,
    fontSize: Theme.typography.size.base,
    color: Theme.colors.text,
    padding: 0,
  },
  leftIcon: {
    marginRight: Theme.spacing.md,
  },
  rightIcon: {
    marginLeft: Theme.spacing.md,
  },
  error: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.error,
    marginTop: Theme.spacing.xs,
  },
  helper: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
});

export default Input;
