import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Avatar, Button, Card, Loading } from "@/components/ui";
import { AppointmentStatus } from "@/constants/Enums";
import { Theme } from "@/constants/Theme";
import {
  useAppointment,
  useCancelAppointment,
} from "@/lib/hooks/useAppointments";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Alert,
  Linking,
  ScrollView,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const STATUS_CONFIG: Record<
  string,
  { color: string; label: string; icon: string }
> = {
  [AppointmentStatus.PENDING]: {
    color: Theme.colors.accent.yellow,
    label: "Chờ xác nhận",
    icon: "time-outline",
  },
  [AppointmentStatus.CONFIRMED]: {
    color: Theme.colors.accent.blue,
    label: "Đã xác nhận",
    icon: "checkmark-circle-outline",
  },
  [AppointmentStatus.IN_PROGRESS]: {
    color: Theme.colors.primary,
    label: "Đang khám",
    icon: "pulse-outline",
  },
  [AppointmentStatus.COMPLETED]: {
    color: Theme.colors.success,
    label: "Hoàn thành",
    icon: "checkmark-done-outline",
  },
  [AppointmentStatus.CANCELLED]: {
    color: Theme.colors.error,
    label: "Đã hủy",
    icon: "close-circle-outline",
  },
  [AppointmentStatus.NO_SHOW]: {
    color: Theme.colors.textTertiary,
    label: "Không đến",
    icon: "alert-circle-outline",
  },
} as const;

export default function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: appointmentData, isLoading, refetch } = useAppointment(id!);
  const cancelAppointment = useCancelAppointment();

  if (isLoading || !appointmentData) {
    return <Loading text="Đang tải thông tin lịch hẹn..." />;
  }

  const appointment = Array.isArray(appointmentData)
    ? appointmentData[0]
    : appointmentData;
  const statusConfig =
    STATUS_CONFIG[appointment.status] ||
    STATUS_CONFIG[AppointmentStatus.PENDING];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleCancel = () => {
    Alert.alert("Hủy Lịch Hẹn", "Bạn có chắc chắn muốn hủy lịch hẹn này?", [
      { text: "Không", style: "cancel" },
      {
        text: "Hủy Lịch",
        style: "destructive",
        onPress: async () => {
          try {
            await cancelAppointment.mutateAsync({ id: id!, reason: undefined });
            Alert.alert("Thành công", "Đã hủy lịch hẹn");
            router.back();
          } catch (error) {
            Alert.alert("Lỗi", "Không thể hủy lịch hẹn");
          }
        },
      },
    ]);
  };

  const handleCall = () => {
    if (appointment.clinic?.phone) {
      Linking.openURL(`tel:${appointment.clinic.phone}`);
    }
  };

  const handleDirections = () => {
    if (appointment.clinic?.address) {
      const address = encodeURIComponent(appointment.clinic.address);
      Linking.openURL(`https://maps.google.com/?q=${address}`);
    }
  };

  const canCancel =
    appointment.status === AppointmentStatus.PENDING ||
    appointment.status === AppointmentStatus.CONFIRMED;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={[Theme.colors.primary, Theme.colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.headerContent}>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusConfig.color },
              ]}
            >
              <Ionicons
                name={statusConfig.icon as any}
                size={16}
                color="#fff"
              />
              <Text style={styles.statusText}>{statusConfig.label}</Text>
            </View>

            <Text style={styles.headerTitle}>
              {appointment.reason || "Khám tổng quát"}
            </Text>

            <View style={styles.dateTimeRow}>
              <View style={styles.dateTimeItem}>
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color="rgba(255,255,255,0.9)"
                />
                <Text style={styles.dateTimeText}>
                  {formatDate(appointment.scheduledAt)}
                </Text>
              </View>
              <View style={styles.dateTimeItem}>
                <Ionicons
                  name="time-outline"
                  size={18}
                  color="rgba(255,255,255,0.9)"
                />
                <Text style={styles.dateTimeText}>
                  {formatTime(appointment.scheduledAt)}
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Pet Info */}
          {appointment.pet && (
            <Card variant="elevated" style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="paw" size={20} color={Theme.colors.secondary} />
                <Text style={styles.sectionTitle}>Thú Cưng</Text>
              </View>
              <TouchableOpacity
                style={styles.petCard}
                onPress={() =>
                  router.push(`/pets/${appointment.pet.id}` as any)
                }
                activeOpacity={0.8}
              >
                <Avatar
                  source={
                    appointment.pet.photoUrl
                      ? { uri: appointment.pet.photoUrl }
                      : undefined
                  }
                  fallback={appointment.pet.name[0]}
                  size="lg"
                />
                <View style={styles.petInfo}>
                  <Text style={styles.petName}>{appointment.pet.name}</Text>
                  <Text style={styles.petBreed}>
                    {appointment.pet.species} •{" "}
                    {appointment.pet.breed || "Không rõ giống"}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Theme.colors.textTertiary}
                />
              </TouchableOpacity>
            </Card>
          )}

          {/* Clinic Info */}
          {appointment.clinic && (
            <Card variant="elevated" style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons
                  name="business"
                  size={20}
                  color={Theme.colors.primary}
                />
                <Text style={styles.sectionTitle}>Phòng Khám</Text>
              </View>
              <View style={styles.clinicCard}>
                <View style={styles.clinicAvatar}>
                  <Ionicons
                    name="medical"
                    size={24}
                    color={Theme.colors.primary}
                  />
                </View>
                <View style={styles.clinicInfo}>
                  <Text style={styles.clinicName}>
                    {appointment.clinic.name}
                  </Text>
                  <View style={styles.clinicDetail}>
                    <Ionicons
                      name="location-outline"
                      size={14}
                      color={Theme.colors.textSecondary}
                    />
                    <Text style={styles.clinicDetailText} numberOfLines={2}>
                      {appointment.clinic.address || "Chưa có địa chỉ"}
                    </Text>
                  </View>
                  {appointment.clinic.phone && (
                    <View style={styles.clinicDetail}>
                      <Ionicons
                        name="call-outline"
                        size={14}
                        color={Theme.colors.textSecondary}
                      />
                      <Text style={styles.clinicDetailText}>
                        {appointment.clinic.phone}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.clinicActions}>
                <TouchableOpacity
                  style={styles.clinicAction}
                  onPress={handleCall}
                >
                  <Ionicons
                    name="call"
                    size={20}
                    color={Theme.colors.success}
                  />
                  <Text
                    style={[
                      styles.clinicActionText,
                      { color: Theme.colors.success },
                    ]}
                  >
                    Gọi điện
                  </Text>
                </TouchableOpacity>
                <View style={styles.actionDivider} />
                <TouchableOpacity
                  style={styles.clinicAction}
                  onPress={handleDirections}
                >
                  <Ionicons
                    name="navigate"
                    size={20}
                    color={Theme.colors.accent.blue}
                  />
                  <Text
                    style={[
                      styles.clinicActionText,
                      { color: Theme.colors.accent.blue },
                    ]}
                  >
                    Chỉ đường
                  </Text>
                </TouchableOpacity>
              </View>
            </Card>
          )}

          {/* Notes */}
          {appointment.notes && (
            <Card variant="elevated" style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons
                  name="document-text"
                  size={20}
                  color={Theme.colors.accent.purple}
                />
                <Text style={styles.sectionTitle}>Ghi Chú</Text>
              </View>
              <Text style={styles.notesText}>{appointment.notes}</Text>
            </Card>
          )}

          {/* Actions */}
          <View style={styles.actions}>
            {canCancel && (
              <>
                <Button
                  variant="outline"
                  onPress={() =>
                    router.push(`/appointments/reschedule/${id}` as any)
                  }
                  leftIcon={
                    <Ionicons
                      name="calendar-outline"
                      size={18}
                      color={Theme.colors.primary}
                    />
                  }
                  style={styles.actionButton}
                >
                  Đổi Lịch
                </Button>
                <Button
                  variant="danger"
                  onPress={handleCancel}
                  loading={cancelAppointment.isPending}
                  leftIcon={
                    <Ionicons
                      name="close-circle-outline"
                      size={18}
                      color="#fff"
                    />
                  }
                  style={styles.actionButton}
                >
                  Hủy Lịch
                </Button>
              </>
            )}

            {appointment.status === AppointmentStatus.COMPLETED && (
              <Button
                variant="primary"
                onPress={() => router.push(`/appointments/${id}/rating` as any)}
                leftIcon={
                  <Ionicons name="star-outline" size={18} color="#fff" />
                }
                fullWidth
              >
                Đánh Giá
              </Button>
            )}
          </View>

          <View style={{ height: Theme.spacing.xxxl }} />
        </View>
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
  header: {
    paddingBottom: Theme.spacing.xxl,
    paddingHorizontal: Theme.spacing.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.lg,
  },
  headerContent: {
    alignItems: "center",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xs,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.radius.round,
    marginBottom: Theme.spacing.md,
  },
  statusText: {
    fontSize: Theme.typography.size.sm,
    fontWeight: Theme.typography.weight.semibold,
    color: "#fff",
  },
  headerTitle: {
    fontSize: Theme.typography.size.xxl,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
    textAlign: "center",
    marginBottom: Theme.spacing.md,
  },
  dateTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xl,
  },
  dateTimeItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xs,
  },
  dateTimeText: {
    fontSize: Theme.typography.size.sm,
    color: "rgba(255,255,255,0.9)",
  },
  content: {
    padding: Theme.spacing.base,
    marginTop: -Theme.spacing.lg,
  },
  section: {
    marginBottom: Theme.spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  sectionTitle: {
    fontSize: Theme.typography.size.md,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
  },
  petCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSecondary,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.md,
  },
  petInfo: {
    flex: 1,
    marginLeft: Theme.spacing.md,
  },
  petName: {
    fontSize: Theme.typography.size.md,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
  },
  petBreed: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
  clinicCard: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  clinicAvatar: {
    width: 48,
    height: 48,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  clinicInfo: {
    flex: 1,
    marginLeft: Theme.spacing.md,
  },
  clinicName: {
    fontSize: Theme.typography.size.md,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.sm,
  },
  clinicDetail: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Theme.spacing.xs,
    marginBottom: Theme.spacing.xs,
  },
  clinicDetailText: {
    flex: 1,
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    lineHeight: 18,
  },
  clinicActions: {
    flexDirection: "row",
    marginTop: Theme.spacing.md,
    paddingTop: Theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.border,
  },
  clinicAction: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Theme.spacing.sm,
    paddingVertical: Theme.spacing.sm,
  },
  clinicActionText: {
    fontSize: Theme.typography.size.sm,
    fontWeight: Theme.typography.weight.semibold,
  },
  actionDivider: {
    width: 1,
    backgroundColor: Theme.colors.border,
    marginVertical: Theme.spacing.xs,
  },
  notesText: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.textSecondary,
    lineHeight: 22,
  },
  actions: {
    flexDirection: "row",
    gap: Theme.spacing.md,
    marginTop: Theme.spacing.lg,
  },
  actionButton: {
    flex: 1,
  },
} as const satisfies Record<string, ViewStyle | TextStyle>;
