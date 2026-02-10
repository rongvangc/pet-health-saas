/**
 * Avatar Component - Modern Design System
 * Display user/pet profile image with fallback
 */

import { Theme } from "@/constants/Theme";
import React from "react";
import { Image, StyleSheet, Text, View, type ImageProps } from "react-native";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

interface AvatarProps {
  source?: ImageProps["source"];
  fallback?: string;
  size?: AvatarSize;
  rounded?: boolean;
}

const SIZES = {
  xs: { container: 28, text: 11, radius: 8 },
  sm: { container: 36, text: 13, radius: 10 },
  md: { container: 48, text: 18, radius: 14 },
  lg: { container: 64, text: 24, radius: 18 },
  xl: { container: 96, text: 36, radius: 24 },
};

export function Avatar({
  source,
  fallback = "?",
  size = "md",
  rounded = true,
}: AvatarProps) {
  const sizeConfig = SIZES[size];

  return (
    <View
      style={[
        styles.container,
        {
          width: sizeConfig.container,
          height: sizeConfig.container,
          borderRadius: rounded ? sizeConfig.container / 2 : sizeConfig.radius,
        },
      ]}
    >
      {source ? (
        <Image
          source={source}
          style={[
            styles.image,
            {
              width: sizeConfig.container,
              height: sizeConfig.container,
              borderRadius: rounded
                ? sizeConfig.container / 2
                : sizeConfig.radius,
            },
          ]}
          resizeMode="cover"
        />
      ) : (
        <Text style={[styles.fallback, { fontSize: sizeConfig.text }]}>
          {fallback.charAt(0).toUpperCase()}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Theme.colors.primaryLight + "30",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  fallback: {
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weight.bold,
  },
});

export default Avatar;
