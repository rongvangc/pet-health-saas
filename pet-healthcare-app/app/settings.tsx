import { Ionicons } from "@/components/Ionicons";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    ScrollView,
    Switch,
    Text,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Theme } from "@/constants/Theme";
import { useAuth } from "@/lib/hooks/useAuth";

interface SettingItemProps {
  icon: string;
  iconColor?: string;
  title: string;
  subtitle?: string;
  value?: boolean;
  onToggle?: (value: boolean) => void;
  onPress?: () => void;
  showArrow?: boolean;
  destructive?: boolean;
}

function SettingItem({
  icon,
  iconColor = Theme.colors.primary,
  title,
  subtitle,
  value,
  onToggle,
  onPress,
  showArrow = true,
  destructive = false,
}: SettingItemProps) {
  const isToggle = typeof value === "boolean" && onToggle;

  const content = (
    <View style={styles.settingItem}>
      <View
        style={[styles.iconContainer, { backgroundColor: `${iconColor}15` }]}
      >
        <Ionicons name={icon as any} size={20} color={iconColor} />
      </View>
      <View style={styles.settingContent}>
        <Text
          style={[styles.settingTitle, destructive && styles.destructiveText]}
        >
          {title}
        </Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {isToggle ? (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{
            false: Theme.colors.border,
            true: `${Theme.colors.primary}50`,
          }}
          thumbColor={value ? Theme.colors.primary : "#f4f3f4"}
        />
      ) : showArrow ? (
        <Ionicons
          name="chevron-forward"
          size={20}
          color={Theme.colors.textTertiary}
        />
      ) : null}
    </View>
  );

  if (isToggle) {
    return content;
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      {content}
    </TouchableOpacity>
  );
}

function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();

  // Settings state
  const [pushNotifications, setPushNotifications] = useState(true);
  const [appointmentReminders, setAppointmentReminders] = useState(true);
  const [vaccinationReminders, setVaccinationReminders] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [biometricAuth, setBiometricAuth] = useState(false);

  const handleLogout = () => {
    Alert.alert("Đăng xuất", "Bạn có chắc muốn đăng xuất không?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Đăng xuất",
        style: "destructive",
        onPress: () => {
          logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Xóa tài khoản",
      "Hành động này không thể hoàn tác. Tất cả dữ liệu của bạn sẽ bị xóa vĩnh viễn.",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa tài khoản",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Thông báo",
              "Chức năng xóa tài khoản đang phát triển. Vui lòng liên hệ hỗ trợ.",
            );
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "Cài đặt",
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Account Section */}
        <SectionHeader title="TÀI KHOẢN" />
        <View style={styles.section}>
          <SettingItem
            icon="person-outline"
            title="Chỉnh sửa hồ sơ"
            onPress={() => router.push("/profile/edit")}
          />
          <SettingItem
            icon="lock-closed-outline"
            title="Đổi mật khẩu"
            onPress={() => router.push("/profile/change-password")}
          />
          <SettingItem
            icon="finger-print-outline"
            title="Đăng nhập sinh trắc học"
            subtitle="Face ID / Touch ID"
            value={biometricAuth}
            onToggle={setBiometricAuth}
          />
        </View>

        {/* Notifications Section */}
        <SectionHeader title="THÔNG BÁO" />
        <View style={styles.section}>
          <SettingItem
            icon="notifications-outline"
            title="Thông báo đẩy"
            value={pushNotifications}
            onToggle={setPushNotifications}
          />
          <SettingItem
            icon="calendar-outline"
            title="Nhắc lịch hẹn"
            subtitle="Nhắc trước 24h và 1h"
            value={appointmentReminders}
            onToggle={setAppointmentReminders}
          />
          <SettingItem
            icon="medical-outline"
            title="Nhắc tiêm phòng"
            value={vaccinationReminders}
            onToggle={setVaccinationReminders}
          />
          <SettingItem
            icon="mail-outline"
            title="Thông báo qua email"
            value={emailNotifications}
            onToggle={setEmailNotifications}
          />
        </View>

        {/* Appearance Section */}
        <SectionHeader title="GIAO DIỆN" />
        <View style={styles.section}>
          <SettingItem
            icon="moon-outline"
            title="Chế độ tối"
            value={darkMode}
            onToggle={setDarkMode}
          />
          <SettingItem
            icon="language-outline"
            title="Ngôn ngữ"
            subtitle="Tiếng Việt"
            onPress={() =>
              Alert.alert("Ngôn ngữ", "Hiện chỉ hỗ trợ Tiếng Việt")
            }
          />
        </View>

        {/* Support Section */}
        <SectionHeader title="HỖ TRỢ" />
        <View style={styles.section}>
          <SettingItem
            icon="call-outline"
            iconColor={Theme.colors.success}
            title="Liên hệ khẩn cấp"
            onPress={() => router.push("/emergency")}
          />
          <SettingItem
            icon="help-circle-outline"
            title="Trung tâm trợ giúp"
            onPress={() => Alert.alert("Trợ giúp", "Chức năng đang phát triển")}
          />
          <SettingItem
            icon="chatbubble-outline"
            title="Gửi phản hồi"
            onPress={() => Alert.alert("Phản hồi", "Chức năng đang phát triển")}
          />
          <SettingItem
            icon="star-outline"
            iconColor={Theme.colors.warning}
            title="Đánh giá ứng dụng"
            onPress={() => Alert.alert("Đánh giá", "Chức năng đang phát triển")}
          />
        </View>

        {/* About Section */}
        <SectionHeader title="VỀ ỨNG DỤNG" />
        <View style={styles.section}>
          <SettingItem
            icon="information-circle-outline"
            title="Về Pet Healthcare"
            subtitle="Phiên bản 1.0.0"
            onPress={() =>
              Alert.alert(
                "Pet Healthcare",
                "Phiên bản 1.0.0\n\nỨng dụng chăm sóc sức khỏe thú cưng toàn diện.",
              )
            }
          />
          <SettingItem
            icon="document-text-outline"
            title="Điều khoản sử dụng"
            onPress={() =>
              Alert.alert("Điều khoản", "Chức năng đang phát triển")
            }
          />
          <SettingItem
            icon="shield-checkmark-outline"
            title="Chính sách bảo mật"
            onPress={() => Alert.alert("Bảo mật", "Chức năng đang phát triển")}
          />
        </View>

        {/* Danger Zone */}
        <SectionHeader title="VÙNG NGUY HIỂM" />
        <View style={styles.section}>
          <SettingItem
            icon="log-out-outline"
            iconColor={Theme.colors.warning}
            title="Đăng xuất"
            showArrow={false}
            onPress={handleLogout}
          />
          <SettingItem
            icon="trash-outline"
            iconColor={Theme.colors.error}
            title="Xóa tài khoản"
            destructive
            showArrow={false}
            onPress={handleDeleteAccount}
          />
        </View>
      </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "600",
    color: Theme.colors.textSecondary,
    marginTop: 24,
    marginBottom: 8,
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  section: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    overflow: "hidden",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: Theme.colors.text,
  },
  settingSubtitle: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  destructiveText: {
    color: Theme.colors.error,
  },
} as const satisfies Record<string, ViewStyle | TextStyle>;
