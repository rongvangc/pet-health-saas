/**
 * EmptyState Component
 * Display when no data is available
 */

import { Ionicons } from "@/components/Ionicons";
import { Theme } from "@/constants/Theme";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Button from "./Button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {icon ? (
        <View style={styles.iconContainer}>{icon}</View>
      ) : (
        <View style={styles.iconContainer}>
          <Ionicons
            name="folder-open-outline"
            size={48}
            color={Theme.colors.textTertiary}
          />
        </View>
      )}

      <Text style={styles.title}>{title}</Text>

      {description && <Text style={styles.description}>{description}</Text>}

      {actionLabel && onAction && (
        <View style={styles.buttonContainer}>
          <Button onPress={onAction} variant="primary">
            {actionLabel}
          </Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Theme.spacing.xxl,
  },
  iconContainer: {
    marginBottom: Theme.spacing.base,
  },
  title: {
    fontSize: Theme.typography.size.lg,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.sm,
    textAlign: "center",
  },
  description: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    marginBottom: Theme.spacing.lg,
  },
  buttonContainer: {
    marginTop: Theme.spacing.md,
  },
});

export default EmptyState;
