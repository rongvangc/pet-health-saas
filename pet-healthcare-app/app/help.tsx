import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Theme } from "@/constants/Theme";
import { router } from "expo-router";
import React from "react";
import { Linking, ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const FAQ_ITEMS = [
  {
    question: "Làm thế nào để thêm thú cưng mới?",
    answer:
      'Vào tab "Thú cưng", nhấn nút "+" hoặc "Thêm thú cưng" để bắt đầu thêm thông tin thú cưng của bạn.',
  },
  {
    question: "Làm thế nào để đặt lịch khám?",
    answer:
      'Nhấn vào nút "+" ở giữa thanh menu dưới cùng hoặc vào tab "Lịch hẹn" và chọn "Đặt lịch mới".',
  },
  {
    question: "Làm thế nào để hủy lịch hẹn?",
    answer:
      'Vào chi tiết lịch hẹn cần hủy, cuộn xuống dưới và nhấn nút "Hủy lịch hẹn".',
  },
  {
    question: "Làm thế nào để cập nhật hồ sơ y tế?",
    answer:
      'Vào chi tiết thú cưng, chọn tab "Hồ sơ y tế" để xem và cập nhật thông tin sức khỏe.',
  },
  {
    question: "Tôi quên mật khẩu, phải làm sao?",
    answer:
      'Tại màn hình đăng nhập, nhấn "Quên mật khẩu" và làm theo hướng dẫn để đặt lại mật khẩu.',
  },
];

const CONTACT_OPTIONS = [
  {
    icon: "call",
    label: "Gọi điện hỗ trợ",
    subtitle: "1900-xxxx (8:00 - 22:00)",
    action: () => Linking.openURL("tel:1900xxxx"),
  },
  {
    icon: "mail",
    label: "Gửi email",
    subtitle: "support@pethealth.vn",
    action: () => Linking.openURL("mailto:support@pethealth.vn"),
  },
  {
    icon: "chatbubbles",
    label: "Chat trực tuyến",
    subtitle: "Trả lời trong vòng 5 phút",
    action: () => {},
  },
  {
    icon: "logo-facebook",
    label: "Facebook",
    subtitle: "fb.com/pethealth.vn",
    action: () => Linking.openURL("https://facebook.com/pethealth.vn"),
  },
];

export default function HelpScreen() {
  const [expandedFaq, setExpandedFaq] = React.useState<number | null>(null);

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
        <Text style={styles.headerTitle}>Trợ giúp & Hỗ trợ</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Support Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerIcon}>
            <Ionicons name="headset" size={48} color={Theme.colors.primary} />
          </View>
          <Text style={styles.bannerTitle}>
            Chúng tôi luôn sẵn sàng hỗ trợ bạn
          </Text>
          <Text style={styles.bannerSubtitle}>
            Liên hệ với đội ngũ hỗ trợ 24/7 để được giải đáp mọi thắc mắc
          </Text>
        </View>

        {/* Contact Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Liên hệ hỗ trợ</Text>
          <View style={styles.contactGrid}>
            {CONTACT_OPTIONS.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={styles.contactCard}
                onPress={option.action}
                activeOpacity={0.7}
              >
                <View style={styles.contactIcon}>
                  <Ionicons
                    name={option.icon as any}
                    size={24}
                    color={Theme.colors.primary}
                  />
                </View>
                <Text style={styles.contactLabel}>{option.label}</Text>
                <Text style={styles.contactSubtitle}>{option.subtitle}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Câu hỏi thường gặp</Text>
          {FAQ_ITEMS.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.faqItem}
              onPress={() =>
                setExpandedFaq(expandedFaq === index ? null : index)
              }
              activeOpacity={0.7}
            >
              <View style={styles.faqHeader}>
                <Text style={styles.faqQuestion}>{item.question}</Text>
                <Ionicons
                  name={expandedFaq === index ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={Theme.colors.textSecondary}
                />
              </View>
              {expandedFaq === index && (
                <Text style={styles.faqAnswer}>{item.answer}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Report Bug */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.reportBug} activeOpacity={0.7}>
            <View style={styles.reportIcon}>
              <Ionicons name="bug" size={24} color={Theme.colors.warning} />
            </View>
            <View style={styles.reportText}>
              <Text style={styles.reportTitle}>Báo cáo lỗi</Text>
              <Text style={styles.reportSubtitle}>
                Giúp chúng tôi cải thiện ứng dụng
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Theme.colors.textTertiary}
            />
          </TouchableOpacity>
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
  banner: {
    alignItems: "center",
    padding: Theme.spacing.xxl,
    backgroundColor: Theme.colors.primary + "10",
    marginBottom: Theme.spacing.lg,
  },
  bannerIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Theme.colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.base,
  },
  bannerTitle: {
    fontSize: Theme.typography.size.xl,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
    textAlign: "center",
    marginBottom: Theme.spacing.sm,
  },
  bannerSubtitle: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  section: {
    paddingHorizontal: Theme.spacing.base,
    marginBottom: Theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: Theme.typography.size.lg,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.base,
  },
  contactGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Theme.spacing.md,
  },
  contactCard: {
    width: "47%",
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.base,
    alignItems: "center",
    ...Theme.shadows.sm,
  },
  contactIcon: {
    width: 52,
    height: 52,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.sm,
  },
  contactLabel: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
  },
  contactSubtitle: {
    fontSize: Theme.typography.size.xs,
    color: Theme.colors.textSecondary,
    textAlign: "center",
  },
  faqItem: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.base,
    marginBottom: Theme.spacing.md,
    ...Theme.shadows.sm,
  },
  faqHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  faqQuestion: {
    flex: 1,
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginRight: Theme.spacing.sm,
  },
  faqAnswer: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.md,
    lineHeight: 22,
  },
  reportBug: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.warning + "10",
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.base,
    gap: Theme.spacing.base,
  },
  reportIcon: {
    width: 48,
    height: 48,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.warning + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  reportText: {
    flex: 1,
  },
  reportTitle: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
  },
  reportSubtitle: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
} as const;
