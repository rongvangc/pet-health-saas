import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Theme } from "@/constants/Theme";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import { Linking, ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const FEATURES = [
  {
    icon: "paw",
    title: "Quản lý thú cưng",
    description: "Theo dõi sức khỏe và thông tin",
  },
  {
    icon: "calendar",
    title: "Đặt lịch khám",
    description: "Đặt hẹn nhanh chóng",
  },
  {
    icon: "medical",
    title: "Hồ sơ y tế",
    description: "Lưu trữ đầy đủ lịch sử",
  },
  {
    icon: "notifications",
    title: "Nhắc nhở",
    description: "Không bỏ lỡ lịch hẹn",
  },
];

const SOCIAL_LINKS = [
  { icon: "logo-facebook", url: "https://facebook.com/pethealth" },
  { icon: "logo-instagram", url: "https://instagram.com/pethealth" },
  { icon: "logo-twitter", url: "https://twitter.com/pethealth" },
  { icon: "logo-youtube", url: "https://youtube.com/pethealth" },
];

export default function AboutScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={Theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Về ứng dụng</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* App Logo & Info */}
        <LinearGradient
          colors={[Theme.colors.primary, Theme.colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroSection}
        >
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Ionicons name="paw" size={56} color={Theme.colors.primary} />
            </View>
          </View>
          <Text style={styles.appName}>Pet Health</Text>
          <Text style={styles.appTagline}>Chăm sóc thú cưng thông minh</Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>Phiên bản 1.0.0</Text>
          </View>
        </LinearGradient>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tính năng chính</Text>
          <View style={styles.featuresGrid}>
            {FEATURES.map((feature, index) => (
              <View key={index} style={styles.featureCard}>
                <View style={styles.featureIcon}>
                  <Ionicons
                    name={feature.icon as any}
                    size={24}
                    color={Theme.colors.primary}
                  />
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDesc}>{feature.description}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* About Us */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Về chúng tôi</Text>
          <View style={styles.aboutCard}>
            <Text style={styles.aboutText}>
              Pet Health được phát triển với sứ mệnh mang đến giải pháp chăm sóc
              sức khỏe thú cưng toàn diện và tiện lợi nhất cho người Việt Nam.
            </Text>
            <Text style={styles.aboutText}>
              Chúng tôi kết nối hàng nghìn bác sĩ thú y uy tín và các phòng khám
              chất lượng trên toàn quốc, giúp bạn dễ dàng chăm sóc người bạn bốn
              chân của mình.
            </Text>
          </View>
        </View>

        {/* Social Media */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kết nối với chúng tôi</Text>
          <View style={styles.socialRow}>
            {SOCIAL_LINKS.map((link, index) => (
              <TouchableOpacity
                key={index}
                style={styles.socialButton}
                onPress={() => Linking.openURL(link.url)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={link.icon as any}
                  size={24}
                  color={Theme.colors.primary}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Links */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.linkItem}
            onPress={() => Linking.openURL("https://pethealth.vn/privacy")}
          >
            <Ionicons
              name="shield-checkmark"
              size={22}
              color={Theme.colors.primary}
            />
            <Text style={styles.linkText}>Chính sách bảo mật</Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={Theme.colors.textTertiary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkItem}
            onPress={() => Linking.openURL("https://pethealth.vn/terms")}
          >
            <Ionicons
              name="document-text"
              size={22}
              color={Theme.colors.primary}
            />
            <Text style={styles.linkText}>Điều khoản sử dụng</Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={Theme.colors.textTertiary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkItem}
            onPress={() => Linking.openURL("https://pethealth.vn/licenses")}
          >
            <Ionicons
              name="code-slash"
              size={22}
              color={Theme.colors.primary}
            />
            <Text style={styles.linkText}>Giấy phép nguồn mở</Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={Theme.colors.textTertiary}
            />
          </TouchableOpacity>
        </View>

        {/* Copyright */}
        <View style={styles.footer}>
          <Text style={styles.copyright}>
            © 2024 Pet Health. All rights reserved.
          </Text>
          <Text style={styles.madeWith}>Made with ❤️ in Vietnam</Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = {
  safeArea: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Theme.spacing.base,
    paddingVertical: Theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
    backgroundColor: Theme.colors.surface,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: Theme.typography.size.lg,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
  },
  container: {
    flex: 1,
  },
  heroSection: {
    alignItems: "center",
    paddingVertical: Theme.spacing.xxl * 1.5,
    paddingHorizontal: Theme.spacing.lg,
  },
  logoContainer: {
    marginBottom: Theme.spacing.lg,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    ...Theme.shadows.lg,
  },
  appName: {
    fontSize: 32,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
    marginBottom: Theme.spacing.xs,
  },
  appTagline: {
    fontSize: Theme.typography.size.base,
    color: "rgba(255,255,255,0.9)",
    marginBottom: Theme.spacing.lg,
  },
  versionBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: Theme.spacing.base,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.radius.full,
  },
  versionText: {
    fontSize: Theme.typography.size.sm,
    color: "#fff",
    fontWeight: Theme.typography.weight.medium,
  },
  section: {
    paddingHorizontal: Theme.spacing.base,
    marginTop: Theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: Theme.typography.size.lg,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.base,
  },
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Theme.spacing.md,
  },
  featureCard: {
    width: "47%",
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.base,
    alignItems: "center",
    ...Theme.shadows.sm,
  },
  featureIcon: {
    width: 52,
    height: 52,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.sm,
  },
  featureTitle: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
    textAlign: "center",
  },
  featureDesc: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    textAlign: "center",
  },
  aboutCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.lg,
    gap: Theme.spacing.md,
    ...Theme.shadows.sm,
  },
  aboutText: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.textSecondary,
    lineHeight: 24,
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Theme.spacing.lg,
  },
  socialButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Theme.colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  linkItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    padding: Theme.spacing.base,
    borderRadius: Theme.radius.lg,
    marginBottom: Theme.spacing.md,
    gap: Theme.spacing.md,
    ...Theme.shadows.sm,
  },
  linkText: {
    flex: 1,
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.medium,
    color: Theme.colors.text,
  },
  footer: {
    alignItems: "center",
    paddingVertical: Theme.spacing.xxl,
    paddingHorizontal: Theme.spacing.lg,
  },
  copyright: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textTertiary,
    marginBottom: Theme.spacing.sm,
  },
  madeWith: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
  },
} as const;
