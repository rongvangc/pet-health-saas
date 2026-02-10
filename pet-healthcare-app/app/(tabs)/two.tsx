import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Avatar, Button, Card } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { useAppointments } from "@/lib/hooks/useAppointments";
import { useAuth } from "@/lib/hooks/useAuth";
import { usePets } from "@/lib/hooks/usePets";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const MENU_SECTIONS = [
  {
    title: "Thú Cưng",
    items: [
      {
        icon: "paw-outline",
        label: "Thú Cưng Của Tôi",
        color: Theme.colors.primary,
        route: "/pets",
      },
      {
        icon: "document-text-outline",
        label: "Hồ Sơ Y Tế",
        color: Theme.colors.accent.blue,
        route: "/records",
      },
      {
        icon: "calendar-outline",
        label: "Lịch Hẹn",
        color: Theme.colors.accent.green,
        route: "/appointments",
      },
    ],
  },
  {
    title: "Tài Khoản",
    items: [
      {
        icon: "person-outline",
        label: "Thông Tin Cá Nhân",
        color: Theme.colors.accent.purple,
        route: "/profile/edit",
      },
      {
        icon: "notifications-outline",
        label: "Thông Báo",
        color: Theme.colors.secondary,
        route: "/notifications",
      },
      {
        icon: "shield-checkmark-outline",
        label: "Bảo Mật",
        color: Theme.colors.accent.teal,
        route: "/profile/change-password",
      },
    ],
  },
  {
    title: "Hỗ Trợ",
    items: [
      {
        icon: "help-circle-outline",
        label: "Trợ Giúp & FAQ",
        color: Theme.colors.accent.pink,
        route: "/help",
      },
      {
        icon: "chatbubbles-outline",
        label: "Liên Hệ Hỗ Trợ",
        color: Theme.colors.textSecondary,
        route: "/help",
      },
    ],
  },
];

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { data: petsData } = usePets();
  const { data: appointmentsData } = useAppointments();

  const pets = Array.isArray(petsData) ? petsData : [];
  const appointments = Array.isArray(appointmentsData)
    ? appointmentsData
    : Array.isArray(appointmentsData)
      ? appointmentsData
      : [];

  const handleSignOut = async () => {
    Alert.alert("Đăng Xuất", "Bạn có chắc chắn muốn đăng xuất?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Đăng Xuất",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
            router.replace("/(auth)/login");
          } catch (err) {
            Alert.alert("Lỗi", "Không thể đăng xuất");
          }
        },
      },
    ]);
  };

  const handleMenuPress = (item: { label: string; route?: string }) => {
    if (item.route) {
      router.push(item.route as any);
    } else {
      Alert.alert("Coming soon", `${item.label} đang được phát triển`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Profile Header with Gradient */}
        <LinearGradient
          colors={[Theme.colors.primary, Theme.colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              <Avatar
                source={user?.imageUrl ? { uri: user.imageUrl } : undefined}
                fallback={user?.firstName?.[0] || user?.email?.[0] || "U"}
                size="xl"
              />
              <TouchableOpacity style={styles.editAvatarButton}>
                <Ionicons name="camera" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
            <Text style={styles.userName}>
              {user?.firstName} {user?.lastName || ""}
            </Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
          </View>
        </LinearGradient>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <Card variant="elevated" style={styles.statsCard}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <View
                  style={[
                    styles.statIcon,
                    { backgroundColor: Theme.colors.primary + "15" },
                  ]}
                >
                  <Ionicons name="paw" size={20} color={Theme.colors.primary} />
                </View>
                <Text style={styles.statNumber}>{pets.length}</Text>
                <Text style={styles.statLabel}>Thú Cưng</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statItem}>
                <View
                  style={[
                    styles.statIcon,
                    { backgroundColor: Theme.colors.accent.blue + "15" },
                  ]}
                >
                  <Ionicons
                    name="calendar"
                    size={20}
                    color={Theme.colors.accent.blue}
                  />
                </View>
                <Text style={styles.statNumber}>{appointments.length}</Text>
                <Text style={styles.statLabel}>Lịch Hẹn</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statItem}>
                <View
                  style={[
                    styles.statIcon,
                    { backgroundColor: Theme.colors.accent.green + "15" },
                  ]}
                >
                  <Ionicons
                    name="star"
                    size={20}
                    color={Theme.colors.accent.green}
                  />
                </View>
                <Text style={styles.statNumber}>0</Text>
                <Text style={styles.statLabel}>Điểm</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Menu Sections */}
        {MENU_SECTIONS.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.menuSection}>
            <Text style={styles.menuSectionTitle}>{section.title}</Text>
            <Card variant="elevated" style={styles.menuCard}>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  onPress={() => handleMenuPress(item)}
                  style={[
                    styles.menuItem,
                    itemIndex < section.items.length - 1 &&
                      styles.menuItemBorder,
                  ]}
                  activeOpacity={0.7}
                >
                  <View style={styles.menuItemLeft}>
                    <View
                      style={[
                        styles.menuIcon,
                        { backgroundColor: item.color + "15" },
                      ]}
                    >
                      <Ionicons
                        name={item.icon as any}
                        size={20}
                        color={item.color}
                      />
                    </View>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={Theme.colors.textTertiary}
                  />
                </TouchableOpacity>
              ))}
            </Card>
          </View>
        ))}

        {/* Sign Out */}
        <View style={styles.signOutContainer}>
          <Button
            variant="danger"
            onPress={handleSignOut}
            leftIcon={
              <Ionicons name="log-out-outline" size={20} color="#fff" />
            }
            fullWidth
          >
            Đăng Xuất
          </Button>
        </View>

        {/* App Version */}
        <Text style={styles.versionText}>Pet Healthcare v1.0.0</Text>

        <View style={{ height: 100 }} />
      </ScrollView>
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
  headerGradient: {
    paddingTop: Theme.spacing.xxxl,
    paddingBottom: Theme.spacing.xxxl + Theme.spacing.xl,
    paddingHorizontal: Theme.spacing.lg,
    borderBottomLeftRadius: Theme.radius.xxl,
    borderBottomRightRadius: Theme.radius.xxl,
  },
  profileHeader: {
    alignItems: "center",
  },
  avatarContainer: {
    position: "relative",
    marginBottom: Theme.spacing.base,
  },
  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#fff",
  },
  userName: {
    fontSize: Theme.typography.size.xxl,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
    marginBottom: Theme.spacing.xs,
  },
  userEmail: {
    fontSize: Theme.typography.size.base,
    color: "rgba(255,255,255,0.85)",
  },
  statsContainer: {
    paddingHorizontal: Theme.spacing.base,
    marginTop: -Theme.spacing.xxl,
  },
  statsCard: {
    padding: Theme.spacing.lg,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.sm,
  },
  statNumber: {
    fontSize: Theme.typography.size.xl,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
  },
  statLabel: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
  statDivider: {
    width: 1,
    height: 60,
    backgroundColor: Theme.colors.border,
  },
  menuSection: {
    paddingHorizontal: Theme.spacing.base,
    marginTop: Theme.spacing.xl,
  },
  menuSectionTitle: {
    fontSize: Theme.typography.size.sm,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Theme.spacing.sm,
    marginLeft: Theme.spacing.xs,
  },
  menuCard: {
    padding: 0,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Theme.spacing.base,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.md,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.medium,
    color: Theme.colors.text,
  },
  signOutContainer: {
    paddingHorizontal: Theme.spacing.base,
    marginTop: Theme.spacing.xxl,
  },
  versionText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textTertiary,
    textAlign: "center",
    marginTop: Theme.spacing.lg,
  },
} as const;
