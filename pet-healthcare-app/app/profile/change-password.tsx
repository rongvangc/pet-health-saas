import { Ionicons } from "@/components/Ionicons";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Input } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { authAPI } from "@/lib/api";
import { useAuth } from "@/lib/hooks/useAuth";

export default function ChangePasswordScreen() {
  const insets = useSafeAreaInsets();
  const [isLoading, setIsLoading] = useState(false);

  // Form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Show/hide password
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Validation state
  const [errors, setErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  const validatePassword = (password: string): string[] => {
    const issues: string[] = [];
    if (password.length < 8) issues.push("Ít nhất 8 ký tự");
    if (!/[A-Z]/.test(password)) issues.push("Ít nhất 1 chữ hoa");
    if (!/[a-z]/.test(password)) issues.push("Ít nhất 1 chữ thường");
    if (!/[0-9]/.test(password)) issues.push("Ít nhất 1 số");
    return issues;
  };

  const getPasswordStrength = (
    password: string,
  ): { level: number; label: string; color: string } => {
    const issues = validatePassword(password);
    if (password.length === 0)
      return { level: 0, label: "", color: Theme.colors.border };
    if (issues.length >= 3)
      return { level: 1, label: "Yếu", color: Theme.colors.error };
    if (issues.length >= 2)
      return { level: 2, label: "Trung bình", color: Theme.colors.warning };
    if (issues.length >= 1)
      return { level: 3, label: "Khá", color: Theme.colors.secondary };
    return { level: 4, label: "Mạnh", color: Theme.colors.success };
  };

  const passwordStrength = getPasswordStrength(newPassword);
  const passwordIssues = validatePassword(newPassword);

  const handleSubmit = async () => {
    // Reset errors
    setErrors({});
    const newErrors: typeof errors = {};

    // Validate
    if (!currentPassword) {
      newErrors.currentPassword = "Vui lòng nhập mật khẩu hiện tại";
    }

    if (!newPassword) {
      newErrors.newPassword = "Vui lòng nhập mật khẩu mới";
    } else if (passwordIssues.length > 0) {
      newErrors.newPassword = "Mật khẩu chưa đủ mạnh";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Vui lòng xác nhận mật khẩu";
    } else if (confirmPassword !== newPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    if (currentPassword === newPassword) {
      newErrors.newPassword = "Mật khẩu mới phải khác mật khẩu hiện tại";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      await authAPI.changePassword(currentPassword, newPassword);

      Alert.alert(
        "Thành công",
        "Mật khẩu đã được thay đổi. Vui lòng đăng nhập lại.",
        [
          {
            text: "OK",
            onPress: () => {
              const { logout } = useAuth();
              logout();
              router.replace("/(auth)/login");
            },
          },
        ],
      );
    } catch (error: any) {
      Alert.alert(
        "Lỗi",
        error?.message ||
          "Không thể đổi mật khẩu. Vui lòng kiểm tra lại mật khẩu hiện tại.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "Đổi mật khẩu",
          headerStyle: { backgroundColor: Theme.colors.surface },
          headerShadowVisible: false,
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.headerButton}
            >
              <Ionicons name="arrow-back" size={24} color={Theme.colors.text} />
            </TouchableOpacity>
          ),
        }}
      />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + 20 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Info Banner */}
          <View style={styles.infoBanner}>
            <Ionicons
              name="shield-checkmark"
              size={24}
              color={Theme.colors.primary}
            />
            <Text style={styles.infoBannerText}>
              Để bảo vệ tài khoản, mật khẩu mới nên có ít nhất 8 ký tự, bao gồm
              chữ hoa, chữ thường và số.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Current Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mật khẩu hiện tại</Text>
              <Input
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Nhập mật khẩu hiện tại"
                secureTextEntry={!showCurrent}
                leftIcon={
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                }
                rightIcon={
                  <TouchableOpacity
                    onPress={() => setShowCurrent(!showCurrent)}
                  >
                    <Ionicons
                      name={showCurrent ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={Theme.colors.textSecondary}
                    />
                  </TouchableOpacity>
                }
                error={errors.currentPassword}
              />
            </View>

            {/* New Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mật khẩu mới</Text>
              <Input
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Nhập mật khẩu mới"
                secureTextEntry={!showNew}
                leftIcon={
                  <Ionicons
                    name="key-outline"
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                }
                rightIcon={
                  <TouchableOpacity onPress={() => setShowNew(!showNew)}>
                    <Ionicons
                      name={showNew ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={Theme.colors.textSecondary}
                    />
                  </TouchableOpacity>
                }
                error={errors.newPassword}
              />

              {/* Password Strength Indicator */}
              {newPassword.length > 0 && (
                <View style={styles.strengthContainer}>
                  <View style={styles.strengthBars}>
                    {[1, 2, 3, 4].map((level) => (
                      <View
                        key={level}
                        style={[
                          styles.strengthBar,
                          {
                            backgroundColor:
                              level <= passwordStrength.level
                                ? passwordStrength.color
                                : Theme.colors.border,
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <Text
                    style={[
                      styles.strengthLabel,
                      { color: passwordStrength.color },
                    ]}
                  >
                    {passwordStrength.label}
                  </Text>
                </View>
              )}

              {/* Password Requirements */}
              {newPassword.length > 0 && (
                <View style={styles.requirements}>
                  {[
                    { label: "Ít nhất 8 ký tự", met: newPassword.length >= 8 },
                    {
                      label: "Ít nhất 1 chữ hoa",
                      met: /[A-Z]/.test(newPassword),
                    },
                    {
                      label: "Ít nhất 1 chữ thường",
                      met: /[a-z]/.test(newPassword),
                    },
                    { label: "Ít nhất 1 số", met: /[0-9]/.test(newPassword) },
                  ].map((req, index) => (
                    <View key={index} style={styles.requirementItem}>
                      <Ionicons
                        name={req.met ? "checkmark-circle" : "ellipse-outline"}
                        size={16}
                        color={
                          req.met
                            ? Theme.colors.success
                            : Theme.colors.textTertiary
                        }
                      />
                      <Text
                        style={[
                          styles.requirementText,
                          {
                            color: req.met
                              ? Theme.colors.success
                              : Theme.colors.textTertiary,
                          },
                        ]}
                      >
                        {req.label}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Confirm Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Xác nhận mật khẩu mới</Text>
              <Input
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Nhập lại mật khẩu mới"
                secureTextEntry={!showConfirm}
                leftIcon={
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                }
                rightIcon={
                  <TouchableOpacity
                    onPress={() => setShowConfirm(!showConfirm)}
                  >
                    <Ionicons
                      name={showConfirm ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={Theme.colors.textSecondary}
                    />
                  </TouchableOpacity>
                }
                error={errors.confirmPassword}
              />
              {confirmPassword.length > 0 &&
                confirmPassword === newPassword && (
                  <View style={styles.matchIndicator}>
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color={Theme.colors.success}
                    />
                    <Text style={styles.matchText}>Mật khẩu khớp</Text>
                  </View>
                )}
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              isLoading && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>
              {isLoading ? "Đang xử lý..." : "Đổi mật khẩu"}
            </Text>
          </TouchableOpacity>

          {/* Forgot Password Link */}
          <TouchableOpacity
            style={styles.forgotLink}
            onPress={() => router.push("/(auth)/forgot-password")}
          >
            <Text style={styles.forgotLinkText}>Quên mật khẩu hiện tại?</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  headerButton: {
    padding: 8,
    marginLeft: -8,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: `${Theme.colors.primary}10`,
    padding: 16,
    borderRadius: Theme.radius.lg,
    marginBottom: 24,
    gap: 12,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 14,
    color: Theme.colors.text,
    lineHeight: 20,
  },
  form: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: 16,
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: Theme.colors.text,
    marginBottom: 8,
  },
  strengthContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 12,
  },
  strengthBars: {
    flexDirection: "row",
    flex: 1,
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: "500",
    minWidth: 70,
    textAlign: "right",
  },
  requirements: {
    marginTop: 12,
    gap: 6,
  },
  requirementItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  requirementText: {
    fontSize: 13,
  },
  matchIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 6,
  },
  matchText: {
    fontSize: 13,
    color: Theme.colors.success,
  },
  submitButton: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: 16,
    borderRadius: Theme.radius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  submitButtonDisabled: {
    backgroundColor: Theme.colors.border,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  forgotLink: {
    alignItems: "center",
    paddingVertical: 12,
  },
  forgotLinkText: {
    fontSize: 14,
    color: Theme.colors.primary,
    fontWeight: "500",
  },
} as const;
