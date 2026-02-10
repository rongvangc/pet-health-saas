import { Ionicons } from "@/components/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack } from "expo-router";
import React from "react";
import {
  Alert,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Theme } from "@/constants/Theme";

interface EmergencyContact {
  id: string;
  name: string;
  type: "clinic" | "hospital" | "poison" | "personal";
  phone: string;
  address?: string;
  available: string;
}

const emergencyContacts: EmergencyContact[] = [
  {
    id: "1",
    name: "Bệnh viện Thú Y 24/7",
    type: "hospital",
    phone: "1900-1234",
    address: "123 Nguyễn Văn Linh, Q.7, TP.HCM",
    available: "24/7",
  },
  {
    id: "2",
    name: "Phòng khám Cấp cứu PetCare",
    type: "clinic",
    phone: "028-1234-5678",
    address: "456 Lê Văn Việt, Q.9, TP.HCM",
    available: "6:00 - 22:00",
  },
  {
    id: "3",
    name: "Đường dây nóng ngộ độc thú cưng",
    type: "poison",
    phone: "1800-5678",
    available: "24/7",
  },
  {
    id: "4",
    name: "Bác sĩ Nguyễn Văn A",
    type: "personal",
    phone: "0901-234-567",
    available: "Theo lịch hẹn",
  },
];

const emergencyTips = [
  {
    icon: "bandage",
    title: "Chảy máu",
    description: "Ấn chặt vải sạch lên vết thương, giữ 5-10 phút.",
  },
  {
    icon: "thermometer",
    title: "Sốt cao",
    description: "Chườm mát vùng bụng và chân, cho uống nước từ từ.",
  },
  {
    icon: "nutrition",
    title: "Ngộ độc",
    description: "KHÔNG gây nôn. Gọi ngay đường dây nóng ngộ độc.",
  },
  {
    icon: "fitness",
    title: "Khó thở",
    description: "Giữ thú cưng bình tĩnh, thoáng khí. Đưa đi cấp cứu ngay.",
  },
  {
    icon: "flash",
    title: "Co giật",
    description: "Không giữ chặt, dọn đồ vật xung quanh. Ghi lại thời gian.",
  },
  {
    icon: "water",
    title: "Đuối nước",
    description:
      "Dốc ngược đầu xuống, thông đường thở. Hô hấp nhân tạo nếu cần.",
  },
];

function getContactIcon(type: EmergencyContact["type"]) {
  switch (type) {
    case "hospital":
      return { name: "medical", color: Theme.colors.error };
    case "clinic":
      return { name: "medkit", color: Theme.colors.warning };
    case "poison":
      return { name: "warning", color: Theme.colors.error };
    case "personal":
      return { name: "person", color: Theme.colors.primary };
    default:
      return { name: "call", color: Theme.colors.success };
  }
}

function EmergencyContactCard({ contact }: { contact: EmergencyContact }) {
  const icon = getContactIcon(contact.type);

  const handleCall = () => {
    const phoneUrl = `tel:${contact.phone.replace(/[^0-9]/g, "")}`;
    Linking.canOpenURL(phoneUrl)
      .then((supported) => {
        if (supported) {
          Linking.openURL(phoneUrl);
        } else {
          Alert.alert("Lỗi", "Không thể thực hiện cuộc gọi");
        }
      })
      .catch(() => Alert.alert("Lỗi", "Không thể thực hiện cuộc gọi"));
  };

  const handleMap = () => {
    if (contact.address) {
      const mapUrl = `https://maps.google.com/?q=${encodeURIComponent(contact.address)}`;
      Linking.openURL(mapUrl);
    }
  };

  return (
    <View style={styles.contactCard}>
      <View style={styles.contactHeader}>
        <View
          style={[styles.contactIcon, { backgroundColor: `${icon.color}15` }]}
        >
          <Ionicons name={icon.name as any} size={24} color={icon.color} />
        </View>
        <View style={styles.contactInfo}>
          <Text style={styles.contactName}>{contact.name}</Text>
          <Text style={styles.contactAvailable}>
            <Ionicons name="time-outline" size={12} /> {contact.available}
          </Text>
        </View>
      </View>

      {contact.address && (
        <TouchableOpacity style={styles.addressRow} onPress={handleMap}>
          <Ionicons
            name="location-outline"
            size={16}
            color={Theme.colors.textSecondary}
          />
          <Text style={styles.addressText}>{contact.address}</Text>
          <Ionicons
            name="navigate-outline"
            size={16}
            color={Theme.colors.primary}
          />
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.callButton} onPress={handleCall}>
        <LinearGradient
          colors={[Theme.colors.success, "#059669"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.callButtonGradient}
        >
          <Ionicons name="call" size={20} color="#fff" />
          <Text style={styles.callButtonText}>{contact.phone}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

function EmergencyTipCard({
  tip,
}: {
  tip: { icon: string; title: string; description: string };
}) {
  return (
    <View style={styles.tipCard}>
      <View style={styles.tipIcon}>
        <Ionicons name={tip.icon as any} size={24} color={Theme.colors.error} />
      </View>
      <View style={styles.tipContent}>
        <Text style={styles.tipTitle}>{tip.title}</Text>
        <Text style={styles.tipDescription}>{tip.description}</Text>
      </View>
    </View>
  );
}

export default function EmergencyScreen() {
  const insets = useSafeAreaInsets();

  const handleCall911 = () => {
    Alert.alert(
      "Gọi cấp cứu",
      "Bạn muốn gọi đến đường dây cấp cứu thú y 24/7?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Gọi ngay",
          style: "destructive",
          onPress: () => Linking.openURL("tel:19001234"),
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "Liên hệ khẩn cấp",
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
        {/* Emergency Banner */}
        <TouchableOpacity onPress={handleCall911} activeOpacity={0.9}>
          <LinearGradient
            colors={[Theme.colors.error, "#DC2626"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.emergencyBanner}
          >
            <View style={styles.emergencyIconContainer}>
              <Ionicons name="call" size={32} color="#fff" />
            </View>
            <View style={styles.emergencyTextContainer}>
              <Text style={styles.emergencyTitle}>Gọi cấp cứu ngay</Text>
              <Text style={styles.emergencySubtitle}>
                Đường dây nóng thú y 24/7
              </Text>
            </View>
            <View style={styles.pulseCircle} />
          </LinearGradient>
        </TouchableOpacity>

        {/* Important Notice */}
        <View style={styles.noticeCard}>
          <Ionicons
            name="information-circle"
            size={24}
            color={Theme.colors.warning}
          />
          <Text style={styles.noticeText}>
            Trong trường hợp khẩn cấp, hãy giữ bình tĩnh và liên hệ ngay với cơ
            sở thú y gần nhất.
          </Text>
        </View>

        {/* Emergency Contacts */}
        <Text style={styles.sectionTitle}>Số điện thoại khẩn cấp</Text>
        <View style={styles.contactsContainer}>
          {emergencyContacts.map((contact) => (
            <EmergencyContactCard key={contact.id} contact={contact} />
          ))}
        </View>

        {/* Emergency Tips */}
        <Text style={styles.sectionTitle}>Sơ cứu cơ bản</Text>
        <View style={styles.tipsContainer}>
          {emergencyTips.map((tip, index) => (
            <EmergencyTipCard key={index} tip={tip} />
          ))}
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Ionicons
            name="warning-outline"
            size={16}
            color={Theme.colors.textTertiary}
          />
          <Text style={styles.disclaimerText}>
            Thông tin sơ cứu chỉ mang tính tham khảo. Luôn đưa thú cưng đến bác
            sĩ thú y càng sớm càng tốt.
          </Text>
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
  emergencyBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderRadius: Theme.radius.xl,
    marginBottom: 16,
    overflow: "hidden",
  },
  emergencyIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  emergencyTextContainer: {
    flex: 1,
  },
  emergencyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 4,
  },
  emergencySubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
  },
  pulseCircle: {
    position: "absolute",
    right: -20,
    top: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  noticeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: `${Theme.colors.warning}10`,
    padding: 16,
    borderRadius: Theme.radius.lg,
    marginBottom: 24,
    gap: 12,
  },
  noticeText: {
    flex: 1,
    fontSize: 14,
    color: Theme.colors.text,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Theme.colors.text,
    marginBottom: 16,
  },
  contactsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  contactCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: 16,
  },
  contactHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: "600",
    color: Theme.colors.text,
    marginBottom: 2,
  },
  contactAvailable: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.background,
    padding: 12,
    borderRadius: Theme.radius.md,
    marginBottom: 12,
    gap: 8,
  },
  addressText: {
    flex: 1,
    fontSize: 13,
    color: Theme.colors.textSecondary,
  },
  callButton: {
    borderRadius: Theme.radius.lg,
    overflow: "hidden",
  },
  callButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 10,
  },
  callButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  tipsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  tipCard: {
    flexDirection: "row",
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: 16,
    gap: 12,
  },
  tipIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: `${Theme.colors.error}10`,
    alignItems: "center",
    justifyContent: "center",
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: Theme.colors.text,
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    lineHeight: 20,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Theme.colors.surface,
    padding: 16,
    borderRadius: Theme.radius.lg,
    gap: 10,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    color: Theme.colors.textTertiary,
    lineHeight: 18,
  },
} as const;
