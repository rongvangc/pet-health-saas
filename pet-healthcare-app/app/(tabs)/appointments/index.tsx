import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Badge, Button, Card, Loading } from "@/components/ui";
import { AppointmentStatus } from "@/constants/Enums";
import { Theme } from "@/constants/Theme";
import { useAppointments } from "@/lib/hooks/useAppointments";
import { Appointment } from "@/lib/types";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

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

const TABS = [
  { key: "upcoming", label: "Sắp tới" },
  { key: "past", label: "Đã qua" },
  { key: "cancelled", label: "Đã hủy" },
];

export default function AppointmentsScreen() {
  const { data: appointmentsData, isLoading, refetch } = useAppointments();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("upcoming");

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const appointments = Array.isArray(appointmentsData) ? appointmentsData : [];

  const filterAppointments = () => {
    const now = new Date();
    switch (activeTab) {
      case "upcoming":
        return appointments.filter(
          (apt: Appointment) =>
            (apt.status === AppointmentStatus.PENDING ||
              apt.status === AppointmentStatus.CONFIRMED) &&
            new Date(apt.scheduledAt) >= now,
        );
      case "past":
        return appointments.filter(
          (apt: Appointment) =>
            apt.status === AppointmentStatus.COMPLETED ||
            new Date(apt.scheduledAt) < now,
        );
      case "cancelled":
        return appointments.filter(
          (apt: Appointment) =>
            apt.status === AppointmentStatus.CANCELLED ||
            apt.status === AppointmentStatus.NO_SHOW,
        );
      default:
        return appointments;
    }
  };

  const filteredAppointments = filterAppointments();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return <Loading text="Đang tải lịch hẹn..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <LinearGradient
        colors={[Theme.colors.primary, Theme.colors.primaryLight]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Lịch Hẹn</Text>
            <Text style={styles.headerSubtitle}>
              {appointments.length} lịch hẹn
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push("/appointments/book" as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={24} color={Theme.colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab.key && styles.tabTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Theme.colors.primary]}
          />
        }
      >
        {filteredAppointments.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons
                name="calendar-outline"
                size={64}
                color={Theme.colors.textTertiary}
              />
            </View>
            <Text style={styles.emptyTitle}>Không có lịch hẹn</Text>
            <Text style={styles.emptyDescription}>
              {activeTab === "upcoming"
                ? "Bạn chưa có lịch hẹn nào sắp tới. Đặt lịch khám ngay!"
                : "Không có lịch hẹn nào trong mục này."}
            </Text>
            {activeTab === "upcoming" && (
              <Button
                variant="primary"
                onPress={() => router.push("/appointments/book" as any)}
                style={{ marginTop: Theme.spacing.xl }}
              >
                + Đặt Lịch Khám
              </Button>
            )}
          </View>
        ) : (
          filteredAppointments.map((appointment: Appointment) => {
            const statusConfig =
              STATUS_CONFIG[appointment.status] ||
              STATUS_CONFIG[AppointmentStatus.PENDING];

            return (
              <TouchableOpacity
                key={appointment.id}
                activeOpacity={0.8}
                onPress={() =>
                  router.push(`/appointments/${appointment.id}` as any)
                }
              >
                <Card variant="elevated" style={styles.appointmentCard}>
                  <View style={styles.cardHeader}>
                    <View
                      style={[
                        styles.dateBox,
                        { backgroundColor: statusConfig.color + "15" },
                      ]}
                    >
                      <Text
                        style={[styles.dateDay, { color: statusConfig.color }]}
                      >
                        {new Date(appointment.scheduledAt).getDate()}
                      </Text>
                      <Text
                        style={[
                          styles.dateMonth,
                          { color: statusConfig.color },
                        ]}
                      >
                        Th{new Date(appointment.scheduledAt).getMonth() + 1}
                      </Text>
                    </View>
                    <View style={styles.appointmentInfo}>
                      <Text style={styles.appointmentTitle}>
                        {appointment.notes ||
                          appointment.appointmentType ||
                          "Khám tổng quát"}
                      </Text>
                      <View style={styles.timeRow}>
                        <Ionicons
                          name="time-outline"
                          size={14}
                          color={Theme.colors.textSecondary}
                        />
                        <Text style={styles.timeText}>
                          {formatTime(appointment.scheduledAt)}
                        </Text>
                      </View>
                      <View style={styles.clinicRow}>
                        <Ionicons
                          name="business-outline"
                          size={14}
                          color={Theme.colors.textSecondary}
                        />
                        <Text style={styles.clinicText} numberOfLines={1}>
                          {appointment.clinic?.name || "Phòng khám"}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.statusContainer}>
                      <Ionicons
                        name={statusConfig.icon as any}
                        size={20}
                        color={statusConfig.color}
                      />
                    </View>
                  </View>

                  {appointment.pet && (
                    <View style={styles.petRow}>
                      <View style={styles.petAvatar}>
                        <Text style={styles.petAvatarText}>
                          {appointment.pet.name[0]}
                        </Text>
                      </View>
                      <Text style={styles.petName}>{appointment.pet.name}</Text>
                      <Badge variant="default" size="sm">
                        {statusConfig.label}
                      </Badge>
                    </View>
                  )}
                </Card>
              </TouchableOpacity>
            );
          })
        )}

        {/* Book New Appointment Card */}
        {filteredAppointments.length > 0 && activeTab === "upcoming" && (
          <TouchableOpacity
            style={styles.bookCard}
            onPress={() => router.push("/appointments/book" as any)}
            activeOpacity={0.8}
          >
            <View style={styles.bookIconContainer}>
              <Ionicons
                name="add-circle"
                size={32}
                color={Theme.colors.primary}
              />
            </View>
            <Text style={styles.bookText}>Đặt lịch khám mới</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: Theme.spacing.xxxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = {
  safeArea: {
    flex: 1,
    backgroundColor: Theme.colors.primary,
  },
  header: {
    paddingTop: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xl,
    paddingHorizontal: Theme.spacing.lg,
    borderBottomLeftRadius: Theme.radius.xxl,
    borderBottomRightRadius: Theme.radius.xxl,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: Theme.typography.size.xxl,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: Theme.typography.size.sm,
    color: "rgba(255,255,255,0.8)",
    marginTop: Theme.spacing.xs,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.xs,
    marginTop: Theme.spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: Theme.spacing.sm,
    alignItems: "center",
    borderRadius: Theme.radius.md,
  },
  tabActive: {
    backgroundColor: "#fff",
  },
  tabText: {
    fontSize: Theme.typography.size.sm,
    fontWeight: Theme.typography.weight.medium,
    color: "rgba(255,255,255,0.8)",
  },
  tabTextActive: {
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weight.semibold,
  },
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  scrollContent: {
    padding: Theme.spacing.base,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Theme.spacing.xxxl,
    paddingHorizontal: Theme.spacing.xxl,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Theme.colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.xl,
  },
  emptyTitle: {
    fontSize: Theme.typography.size.xl,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.sm,
  },
  emptyDescription: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  appointmentCard: {
    marginBottom: Theme.spacing.md,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  dateBox: {
    width: 56,
    height: 56,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  dateDay: {
    fontSize: Theme.typography.size.xl,
    fontWeight: Theme.typography.weight.bold,
  },
  dateMonth: {
    fontSize: Theme.typography.size.xs,
    fontWeight: Theme.typography.weight.medium,
    textTransform: "uppercase",
  },
  appointmentInfo: {
    flex: 1,
    marginLeft: Theme.spacing.md,
  },
  appointmentTitle: {
    fontSize: Theme.typography.size.md,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xs,
    marginBottom: Theme.spacing.xs,
  },
  timeText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
  },
  clinicRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xs,
  },
  clinicText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    flex: 1,
  },
  statusContainer: {
    padding: Theme.spacing.sm,
  },
  petRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Theme.spacing.md,
    paddingTop: Theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.border,
    gap: Theme.spacing.sm,
  },
  petAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Theme.colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  petAvatarText: {
    fontSize: Theme.typography.size.sm,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
  },
  petName: {
    flex: 1,
    fontSize: Theme.typography.size.sm,
    fontWeight: Theme.typography.weight.medium,
    color: Theme.colors.text,
  },
  bookCard: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: Theme.colors.border,
    borderRadius: Theme.radius.xl,
    padding: Theme.spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Theme.colors.surfaceSecondary,
    marginTop: Theme.spacing.md,
  },
  bookIconContainer: {
    marginBottom: Theme.spacing.sm,
  },
  bookText: {
    fontSize: Theme.typography.size.md,
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weight.semibold,
  },
} as const satisfies Record<string, ViewStyle | TextStyle>;
