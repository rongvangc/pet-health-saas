import { Text } from "@/components/Themed";
import { Button, Card, Input } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ArrowLeft, LockOpen, Mail } from "lucide-react-native";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập email");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Lỗi", "Email không hợp lệ");
      return;
    }

    setIsSubmitting(true);
    try {
      // TODO: Implement actual password reset logic with Clerk
      await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate API call
      setIsSubmitted(true);
    } catch (error: any) {
      Alert.alert("Lỗi", error?.message || "Không thể gửi email khôi phục");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      Alert.alert("Thành công", "Đã gửi lại email khôi phục");
    } catch (error) {
      Alert.alert("Lỗi", "Không thể gửi lại email");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <LinearGradient
          colors={[Theme.colors.primary, Theme.colors.primaryLight]}
          style={styles.successContainer}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.successContent}>
            <View style={styles.successIcon}>
              <Mail size={64} color={Theme.colors.primary} />
            </View>
            <Text style={styles.successTitle}>Kiểm Tra Email</Text>
            <Text style={styles.successText}>
              Chúng tôi đã gửi hướng dẫn khôi phục mật khẩu đến
            </Text>
            <Text style={styles.emailHighlight}>{email}</Text>

            <Card variant="elevated" style={styles.instructionCard}>
              <View style={styles.instructionItem}>
                <View style={styles.instructionNumber}>
                  <Text style={styles.numberText}>1</Text>
                </View>
                <Text style={styles.instructionText}>Mở email của bạn</Text>
              </View>
              <View style={styles.instructionItem}>
                <View style={styles.instructionNumber}>
                  <Text style={styles.numberText}>2</Text>
                </View>
                <Text style={styles.instructionText}>
                  Nhấn vào liên kết khôi phục
                </Text>
              </View>
              <View style={styles.instructionItem}>
                <View style={styles.instructionNumber}>
                  <Text style={styles.numberText}>3</Text>
                </View>
                <Text style={styles.instructionText}>Tạo mật khẩu mới</Text>
              </View>
            </Card>

            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>Không nhận được email?</Text>
              <TouchableOpacity onPress={handleResend} disabled={isSubmitting}>
                <Text style={styles.resendLink}>Gửi lại</Text>
              </TouchableOpacity>
            </View>

            <Button
              variant="primary"
              onPress={() => router.replace("/login")}
              fullWidth
              style={styles.backToLoginBtn}
            >
              Quay Lại Đăng Nhập
            </Button>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <LinearGradient
          colors={[Theme.colors.primary, Theme.colors.primaryLight]}
          style={styles.header}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <LockOpen size={36} color={Theme.colors.primary} />
            </View>
            <Text style={styles.headerTitle}>Quên Mật Khẩu?</Text>
            <Text style={styles.headerSubtitle}>
              Đừng lo, chúng tôi sẽ giúp bạn khôi phục
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <Card variant="elevated" style={styles.formCard}>
            <Text style={styles.description}>
              Nhập email đã đăng ký tài khoản. Chúng tôi sẽ gửi hướng dẫn khôi
              phục mật khẩu cho bạn.
            </Text>

            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="example@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              leftIcon={<Mail size={20} color={Theme.colors.textSecondary} />}
            />

            <Button
              variant="primary"
              onPress={handleSubmit}
              loading={isSubmitting}
              fullWidth
              style={styles.submitBtn}
            >
              Gửi Hướng Dẫn
            </Button>
          </Card>

          <TouchableOpacity
            style={styles.backToLogin}
            onPress={() => router.back()}
          >
            <ArrowLeft size={18} color={Theme.colors.primary} />
            <Text style={styles.backToLoginText}>Quay lại đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = {
  safeArea: {
    flex: 1,
    backgroundColor: Theme.colors.primary,
  },
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    paddingTop: Theme.spacing.xxxl,
    paddingBottom: Theme.spacing.xxl,
    paddingHorizontal: Theme.spacing.lg,
    borderBottomLeftRadius: Theme.radius.xxl,
    borderBottomRightRadius: Theme.radius.xxl,
  },
  backButton: {
    position: "absolute",
    top: Theme.spacing.xl,
    left: Theme.spacing.base,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  headerContent: {
    alignItems: "center",
    paddingTop: Theme.spacing.md,
  },
  headerIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.md,
    ...Theme.shadows.lg,
  },
  headerTitle: {
    fontSize: Theme.typography.size.xxl,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
    marginBottom: Theme.spacing.xs,
  },
  headerSubtitle: {
    fontSize: Theme.typography.size.base,
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
  },
  content: {
    flex: 1,
    padding: Theme.spacing.lg,
    marginTop: -Theme.spacing.lg,
  },
  formCard: {
    marginBottom: Theme.spacing.lg,
  },
  description: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.textSecondary,
    lineHeight: 24,
    marginBottom: Theme.spacing.lg,
    textAlign: "center",
  },
  submitBtn: {
    marginTop: Theme.spacing.md,
  },
  backToLogin: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Theme.spacing.xs,
    paddingVertical: Theme.spacing.md,
  },
  backToLoginText: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weight.medium,
  },
  // Success Screen Styles
  successContainer: {
    flex: 1,
  },
  successContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Theme.spacing.lg,
  },
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.xl,
    ...Theme.shadows.lg,
  },
  successTitle: {
    fontSize: Theme.typography.size.xxl,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
    marginBottom: Theme.spacing.md,
  },
  successText: {
    fontSize: Theme.typography.size.base,
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
  },
  emailHighlight: {
    fontSize: Theme.typography.size.md,
    fontWeight: Theme.typography.weight.semibold,
    color: "#fff",
    marginTop: Theme.spacing.xs,
    marginBottom: Theme.spacing.xl,
  },
  instructionCard: {
    width: "100%",
    marginBottom: Theme.spacing.xl,
  },
  instructionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
  },
  instructionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Theme.colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  numberText: {
    fontSize: Theme.typography.size.sm,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.primary,
  },
  instructionText: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.text,
  },
  resendContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.xl,
  },
  resendText: {
    fontSize: Theme.typography.size.sm,
    color: "rgba(255,255,255,0.7)",
  },
  resendLink: {
    fontSize: Theme.typography.size.sm,
    fontWeight: Theme.typography.weight.semibold,
    color: "#fff",
    textDecorationLine: "underline",
  },
  backToLoginBtn: {
    backgroundColor: "#fff",
  },
} as const;
