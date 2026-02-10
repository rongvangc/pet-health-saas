import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Badge, Button, Card, Loading } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { useClinic } from "@/lib/hooks/useClinics";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Alert,
  Dimensions,
  Linking,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const MOCK_SERVICES = [
  {
    id: "1",
    name: "Khám tổng quát",
    price: "200.000đ",
    icon: "fitness-outline",
  },
  { id: "2", name: "Tiêm phòng", price: "150.000đ", icon: "medkit-outline" },
  { id: "3", name: "Xét nghiệm", price: "350.000đ", icon: "flask-outline" },
  { id: "4", name: "Siêu âm", price: "400.000đ", icon: "pulse-outline" },
  { id: "5", name: "Phẫu thuật", price: "Liên hệ", icon: "cut-outline" },
  {
    id: "6",
    name: "Spa & Grooming",
    price: "300.000đ",
    icon: "sparkles-outline",
  },
];

const MOCK_HOURS = [
  { day: "Thứ 2 - Thứ 6", hours: "08:00 - 20:00" },
  { day: "Thứ 7", hours: "08:00 - 18:00" },
  { day: "Chủ nhật", hours: "09:00 - 17:00" },
];

const MOCK_REVIEWS = [
  {
    id: "1",
    name: "Nguyễn Văn A",
    rating: 5,
    comment: "Bác sĩ rất tận tâm, phòng khám sạch sẽ.",
    date: "2 ngày trước",
  },
  {
    id: "2",
    name: "Trần Thị B",
    rating: 4,
    comment: "Dịch vụ tốt, giá cả hợp lý.",
    date: "1 tuần trước",
  },
];

export default function ClinicDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: clinicData, isLoading } = useClinic(id!);

  if (isLoading || !clinicData) {
    return <Loading text="Đang tải thông tin phòng khám..." />;
  }

  const clinic = Array.isArray(clinicData) ? clinicData[0] : clinicData;

  const handleCall = () => {
    if (clinic.phone) {
      Linking.openURL(`tel:${clinic.phone}`);
    } else {
      Alert.alert("Thông báo", "Phòng khám chưa cập nhật số điện thoại");
    }
  };

  const handleDirections = () => {
    if (clinic.address) {
      const address = encodeURIComponent(clinic.address);
      Linking.openURL(`https://maps.google.com/?q=${address}`);
    }
  };

  const handleBooking = () => {
    router.push("/appointments/book" as any);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header Image */}
        <View style={styles.headerImage}>
          <LinearGradient
            colors={[
              Theme.colors.primary + "40",
              Theme.colors.primaryLight + "30",
            ]}
            style={styles.imagePlaceholder}
          >
            <Ionicons name="medical" size={64} color={Theme.colors.primary} />
          </LinearGradient>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={Theme.colors.text} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.shareButton}>
            <Ionicons
              name="share-outline"
              size={24}
              color={Theme.colors.text}
            />
          </TouchableOpacity>

          {/* Mock 24h badge - in real app, check clinic.operatingHours */}
          <Badge variant="success" size="md" style={styles.badge24h}>
            Mở cửa 24h
          </Badge>
        </View>

        <View style={styles.content}>
          {/* Clinic Info */}
          <View style={styles.basicInfo}>
            <Text style={styles.clinicName}>{clinic.name}</Text>

            <View style={styles.ratingRow}>
              <View style={styles.ratingContainer}>
                <Ionicons
                  name="star"
                  size={18}
                  color={Theme.colors.accent.yellow}
                />
                <Text style={styles.ratingText}>4.5</Text>
                <Text style={styles.reviewCount}>(120 đánh giá)</Text>
              </View>
            </View>

            <View style={styles.addressRow}>
              <Ionicons
                name="location-outline"
                size={18}
                color={Theme.colors.textSecondary}
              />
              <Text style={styles.addressText}>
                {clinic.address || "Chưa có địa chỉ"}
              </Text>
            </View>

            {clinic.phone && (
              <View style={styles.phoneRow}>
                <Ionicons
                  name="call-outline"
                  size={18}
                  color={Theme.colors.textSecondary}
                />
                <Text style={styles.phoneText}>{clinic.phone}</Text>
              </View>
            )}
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.actionBtn} onPress={handleCall}>
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: Theme.colors.success + "15" },
                ]}
              >
                <Ionicons name="call" size={22} color={Theme.colors.success} />
              </View>
              <Text style={styles.actionLabel}>Gọi điện</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={handleDirections}
            >
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: Theme.colors.accent.blue + "15" },
                ]}
              >
                <Ionicons
                  name="navigate"
                  size={22}
                  color={Theme.colors.accent.blue}
                />
              </View>
              <Text style={styles.actionLabel}>Chỉ đường</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn}>
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: Theme.colors.error + "15" },
                ]}
              >
                <Ionicons
                  name="heart-outline"
                  size={22}
                  color={Theme.colors.error}
                />
              </View>
              <Text style={styles.actionLabel}>Yêu thích</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn}>
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: Theme.colors.accent.purple + "15" },
                ]}
              >
                <Ionicons
                  name="share-social"
                  size={22}
                  color={Theme.colors.accent.purple}
                />
              </View>
              <Text style={styles.actionLabel}>Chia sẻ</Text>
            </TouchableOpacity>
          </View>

          {/* Services */}
          <Card variant="elevated" style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Dịch Vụ</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>Xem tất cả</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.servicesList}>
              {MOCK_SERVICES.map((service) => (
                <View key={service.id} style={styles.serviceItem}>
                  <View style={styles.serviceIcon}>
                    <Ionicons
                      name={service.icon as any}
                      size={20}
                      color={Theme.colors.primary}
                    />
                  </View>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <Text style={styles.servicePrice}>{service.price}</Text>
                </View>
              ))}
            </View>
          </Card>

          {/* Opening Hours */}
          <Card variant="elevated" style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Giờ Mở Cửa</Text>
              <Badge variant="success" size="sm">
                Đang mở
              </Badge>
            </View>

            <View style={styles.hoursList}>
              {MOCK_HOURS.map((item, index) => (
                <View key={index} style={styles.hoursItem}>
                  <Text style={styles.hoursDay}>{item.day}</Text>
                  <Text style={styles.hoursTime}>{item.hours}</Text>
                </View>
              ))}
            </View>
          </Card>

          {/* Reviews */}
          <Card variant="elevated" style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Đánh Giá</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>Xem tất cả</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.reviewsList}>
              {MOCK_REVIEWS.map((review) => (
                <View key={review.id} style={styles.reviewItem}>
                  <View style={styles.reviewHeader}>
                    <View style={styles.reviewAvatar}>
                      <Text style={styles.reviewAvatarText}>
                        {review.name[0]}
                      </Text>
                    </View>
                    <View style={styles.reviewInfo}>
                      <Text style={styles.reviewName}>{review.name}</Text>
                      <View style={styles.reviewRating}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Ionicons
                            key={i}
                            name={i < review.rating ? "star" : "star-outline"}
                            size={12}
                            color={Theme.colors.accent.yellow}
                          />
                        ))}
                        <Text style={styles.reviewDate}>{review.date}</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.reviewComment}>{review.comment}</Text>
                </View>
              ))}
            </View>
          </Card>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomCTA}>
        <Button
          variant="primary"
          onPress={handleBooking}
          leftIcon={<Ionicons name="calendar" size={20} color="#fff" />}
          fullWidth
        >
          Đặt Lịch Khám
        </Button>
      </View>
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
  headerImage: {
    height: 240,
    position: "relative" as const,
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  backButton: {
    position: "absolute" as const,
    top: 12,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center" as const,
    justifyContent: "center" as const,
    ...Theme.shadows.sm,
  },
  shareButton: {
    position: "absolute" as const,
    top: 12,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center" as const,
    justifyContent: "center" as const,
    ...Theme.shadows.sm,
  },
  badge24h: {
    position: "absolute" as const,
    bottom: 16,
    left: 16,
  },
  content: {
    marginTop: -24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: Theme.colors.background,
    paddingTop: 24,
    paddingHorizontal: 16,
  },
  basicInfo: {
    marginBottom: 20,
  },
  clinicName: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: Theme.colors.text,
    marginBottom: 12,
  },
  ratingRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 4,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: Theme.colors.text,
  },
  reviewCount: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    marginLeft: 4,
  },
  addressRow: {
    flexDirection: "row" as const,
    alignItems: "flex-start" as const,
    gap: 8,
    marginBottom: 8,
  },
  addressText: {
    flex: 1,
    fontSize: 15,
    color: Theme.colors.textSecondary,
    lineHeight: 22,
  },
  phoneRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
  },
  phoneText: {
    fontSize: 15,
    color: Theme.colors.primary,
  },
  quickActions: {
    flexDirection: "row" as const,
    justifyContent: "space-around" as const,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    paddingVertical: 16,
    marginBottom: 20,
    ...Theme.shadows.sm,
  },
  actionBtn: {
    alignItems: "center" as const,
    gap: 8,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "500" as const,
    color: Theme.colors.textSecondary,
  },
  section: {
    marginBottom: 16,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: Theme.colors.text,
  },
  seeAll: {
    fontSize: 14,
    color: Theme.colors.primary,
    fontWeight: "500" as const,
  },
  servicesList: {
    gap: 12,
  },
  serviceItem: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 12,
  },
  serviceIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Theme.colors.primary + "15",
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  serviceName: {
    flex: 1,
    fontSize: 15,
    color: Theme.colors.text,
  },
  servicePrice: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: Theme.colors.primary,
  },
  hoursList: {
    gap: 8,
  },
  hoursItem: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  hoursDay: {
    fontSize: 15,
    color: Theme.colors.text,
  },
  hoursTime: {
    fontSize: 15,
    fontWeight: "500" as const,
    color: Theme.colors.textSecondary,
  },
  reviewsList: {
    gap: 16,
  },
  reviewItem: {
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  reviewHeader: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 12,
    marginBottom: 8,
  },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Theme.colors.primary,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  reviewAvatarText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#fff",
  },
  reviewInfo: {
    flex: 1,
  },
  reviewName: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: Theme.colors.text,
    marginBottom: 4,
  },
  reviewRating: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 2,
  },
  reviewDate: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    marginLeft: 8,
  },
  reviewComment: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    lineHeight: 20,
  },
  bottomCTA: {
    position: "absolute" as const,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Theme.colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.border,
    ...Theme.shadows.lg,
  },
} as const;
