/**
 * Loading Component
 * Loading spinner with optional text
 */

import { Theme } from "@/constants/Theme";
import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

interface LoadingProps {
  size?: "small" | "large";
  text?: string;
  fullScreen?: boolean;
}

export function Loading({
  size = "large",
  text,
  fullScreen = false,
}: LoadingProps) {
  const content = (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={Theme.colors.primary} />
      {text && <Text style={styles.text}>{text}</Text>}
    </View>
  );

  if (fullScreen) {
    return <View style={styles.fullScreen}>{content}</View>;
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    padding: Theme.spacing.xxl,
  },
  text: {
    marginTop: Theme.spacing.base,
    fontSize: Theme.typography.size.base,
    color: Theme.colors.textSecondary,
  },
  fullScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Theme.colors.background,
  },
});

export default Loading;
