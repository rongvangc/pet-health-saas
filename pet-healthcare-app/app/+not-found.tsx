import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Button } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack } from "expo-router";
import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotFoundScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <Stack.Screen options={{ headerShown: false }} />

      <LinearGradient
        colors={[Theme.colors.background, Theme.colors.primary + "10"]}
        style={styles.container}
      >
        <View style={styles.content}>
          {/* Illustration */}
          <View style={styles.illustration}>
            <View style={styles.circle1} />
            <View style={styles.circle2} />
            <View style={styles.iconContainer}>
              <Ionicons name="paw" size={80} color={Theme.colors.primary} />
              <View style={styles.questionMark}>
                <Ionicons name="help" size={32} color="#fff" />
              </View>
            </View>
          </View>

          {/* Content */}
          <Text style={styles.errorCode}>404</Text>
          <Text style={styles.title}>Oops! Lạc Đường Rồi</Text>
          <Text style={styles.description}>
            Trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển đến nơi
            khác.
          </Text>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <Button
              variant="primary"
              onPress={() => router.replace("/")}
              leftIcon={<Ionicons name="home-outline" size={20} color="#fff" />}
              fullWidth
            >
              Về Trang Chủ
            </Button>

            <Button
              variant="outline"
              onPress={() => router.back()}
              leftIcon={
                <Ionicons
                  name="arrow-back-outline"
                  size={20}
                  color={Theme.colors.primary}
                />
              }
              fullWidth
            >
              Quay Lại
            </Button>
          </View>

          {/* Help Link */}
          <View style={styles.helpContainer}>
            <Text style={styles.helpText}>Cần trợ giúp?</Text>
            <Text style={styles.helpLink} onPress={() => {}}>
              Liên hệ hỗ trợ
            </Text>
          </View>
        </View>

        {/* Footer Decoration */}
        <View style={styles.footer}>
          <Ionicons name="paw" size={16} color={Theme.colors.primary + "30"} />
          <Ionicons name="paw" size={20} color={Theme.colors.primary + "40"} />
          <Ionicons name="paw" size={16} color={Theme.colors.primary + "30"} />
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = {
  safeArea: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Theme.spacing.xl,
  },
  illustration: {
    width: 180,
    height: 180,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.xl,
  },
  circle1: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: Theme.colors.primary + "10",
  },
  circle2: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Theme.colors.primary + "15",
  },
  iconContainer: {
    position: "relative",
  },
  questionMark: {
    position: "absolute",
    top: -10,
    right: -15,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Theme.colors.accent.orange,
    alignItems: "center",
    justifyContent: "center",
    ...Theme.shadows.md,
  },
  errorCode: {
    fontSize: 72,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.primary + "30",
    marginBottom: Theme.spacing.xs,
  },
  title: {
    fontSize: Theme.typography.size.xxl,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.sm,
    textAlign: "center",
  },
  description: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: Theme.spacing.xxl,
    maxWidth: 280,
  },
  actions: {
    width: "100%",
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.xl,
  },
  helpContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xs,
  },
  helpText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textTertiary,
  },
  helpLink: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weight.medium,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Theme.spacing.md,
    paddingBottom: Theme.spacing.xl,
  },
} as const;
