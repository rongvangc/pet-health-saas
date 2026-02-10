import { Ionicons } from "@/components/Ionicons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Loading } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import {
  useAppointment,
  useAvailableSlots,
  useRescheduleAppointment,
} from "@/lib/hooks/useAppointments";

// Generate dates for next 14 days
const generateDates = () => {
  const dates = [];
  const today = new Date();

  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push({
      date,
      dayName: date.toLocaleDateString("vi-VN", { weekday: "short" }),
      dayNumber: date.getDate(),
      month: date.toLocaleDateString("vi-VN", { month: "short" }),
      isToday: i === 0,
      fullDate: date.toISOString().split("T")[0],
    });
  }
  return dates;
};

export default function RescheduleAppointmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { data: appointmentData, isLoading: appointmentLoading } =
    useAppointment(id!);
  const rescheduleAppointment = useRescheduleAppointment();

  const dates = useMemo(() => generateDates(), []);

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Fetch available slots when date is selected
  const { data: availableSlotsData } = useAvailableSlots(
    appointmentData?.clinic?.id || "",
    selectedDate || "",
    undefined,
    appointmentData?.vet?.id,
  );

  const timeSlots = availableSlotsData
    ? Array.isArray(availableSlotsData)
      ? availableSlotsData
      : []
    : [];

  if (appointmentLoading || !appointmentData) {
    return <Loading text="Đang tải thông tin lịch hẹn..." />;
  }

  const appointment = Array.isArray(appointmentData)
    ? appointmentData[0]
    : appointmentData;

  const handleReschedule = async () => {
    if (!selectedDate || !selectedTime) {
      Alert.alert("Thông báo", "Vui lòng chọn ngày và giờ mới");
      return;
    }

    Alert.alert(
      "Xác nhận đổi lịch",
      `Bạn muốn đổi lịch hẹn sang:\n\n📅 ${formatDisplayDate(selectedDate)}\n⏰ ${selectedTime}`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xác nhận",
          onPress: async () => {
            setIsLoading(true);
            try {
              const newDateTime = `${selectedDate}T${selectedTime}:00`;
              await rescheduleAppointment.mutateAsync({ id: id!, newDateTime });

              Alert.alert(
                "Thành công",
                "Lịch hẹn đã được cập nhật. Phòng khám sẽ xác nhận trong thời gian sớm nhất.",
                [{ text: "OK", onPress: () => router.back() }],
              );
            } catch (error) {
              Alert.alert("Lỗi", "Không thể đổi lịch. Vui lòng thử lại.");
            } finally {
              setIsLoading(false);
            }
          },
        },
      ],
    );
  };

  const formatDisplayDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "Đổi lịch hẹn",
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
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Current Appointment Info */}
        <View style={styles.currentAppointment}>
          <Text style={styles.currentLabel}>Lịch hẹn hiện tại</Text>
          <View style={styles.currentCard}>
            <View style={styles.currentHeader}>
              <View style={styles.petInfo}>
                <View style={styles.petAvatar}>
                  <Ionicons name="paw" size={20} color={Theme.colors.primary} />
                </View>
                <View>
                  <Text style={styles.petName}>
                    {appointment.pet?.name || "N/A"}
                  </Text>
                  <Text style={styles.petType}>
                    {appointment.pet?.breed || appointment.pet?.species}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.currentDetails}>
              <View style={styles.detailRow}>
                <Ionicons
                  name="medical-outline"
                  size={16}
                  color={Theme.colors.textSecondary}
                />
                <Text style={styles.detailText}>
                  {appointment.clinic?.name}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons
                  name="clipboard-outline"
                  size={16}
                  color={Theme.colors.textSecondary}
                />
                <Text style={styles.detailText}>
                  {appointment.reason || "Khám tổng quát"}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons
                  name="calendar-outline"
                  size={16}
                  color={Theme.colors.textSecondary}
                />
                <Text style={styles.detailText}>
                  {formatDisplayDate(appointment.scheduledAt)} -{" "}
                  {new Date(appointment.scheduledAt).toLocaleTimeString(
                    "vi-VN",
                    { hour: "2-digit", minute: "2-digit" },
                  )}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Arrow */}
        <View style={styles.arrowContainer}>
          <Ionicons name="arrow-down" size={24} color={Theme.colors.primary} />
          <Text style={styles.arrowText}>Chọn lịch mới</Text>
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chọn ngày</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.datesContainer}
          >
            {dates.map((item) => (
              <TouchableOpacity
                key={item.fullDate}
                style={[
                  styles.dateItem,
                  selectedDate === item.fullDate && styles.dateItemSelected,
                  item.isToday && styles.dateItemToday,
                ]}
                onPress={() => setSelectedDate(item.fullDate)}
              >
                <Text
                  style={[
                    styles.dateDayName,
                    selectedDate === item.fullDate && styles.dateTextSelected,
                  ]}
                >
                  {item.dayName}
                </Text>
                <Text
                  style={[
                    styles.dateDayNumber,
                    selectedDate === item.fullDate && styles.dateTextSelected,
                  ]}
                >
                  {item.dayNumber}
                </Text>
                <Text
                  style={[
                    styles.dateMonth,
                    selectedDate === item.fullDate && styles.dateTextSelected,
                  ]}
                >
                  {item.month}
                </Text>
                {item.isToday && <View style={styles.todayDot} />}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Time Selection */}
        {selectedDate && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Chọn giờ</Text>
            <Text style={styles.sectionSubtitle}>
              {formatDisplayDate(selectedDate)}
            </Text>
            <View style={styles.timeSlotsGrid}>
              {timeSlots && timeSlots.length > 0 ? (
                timeSlots.map((slot: any) => (
                  <TouchableOpacity
                    key={slot.time || slot.startTime}
                    style={[
                      styles.timeSlot,
                      !slot.available && styles.timeSlotUnavailable,
                      selectedTime === (slot.time || slot.startTime) &&
                        styles.timeSlotSelected,
                    ]}
                    onPress={() =>
                      slot.available &&
                      setSelectedTime(slot.time || slot.startTime)
                    }
                    disabled={!slot.available}
                  >
                    <Text
                      style={[
                        styles.timeSlotText,
                        !slot.available && styles.timeSlotTextUnavailable,
                        selectedTime === (slot.time || slot.startTime) &&
                          styles.timeSlotTextSelected,
                      ]}
                    >
                      {slot.time || slot.startTime}
                    </Text>
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={styles.noSlotsText}>
                  Không có khung giờ trống trong ngày này
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Summary */}
        {selectedDate && selectedTime && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Ionicons
                name="checkmark-circle"
                size={24}
                color={Theme.colors.success}
              />
              <Text style={styles.summaryTitle}>Lịch hẹn mới</Text>
            </View>
            <View style={styles.summaryContent}>
              <View style={styles.summaryRow}>
                <Ionicons
                  name="calendar"
                  size={18}
                  color={Theme.colors.primary}
                />
                <Text style={styles.summaryText}>
                  {formatDisplayDate(selectedDate)}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Ionicons name="time" size={18} color={Theme.colors.primary} />
                <Text style={styles.summaryText}>{selectedTime}</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            (!selectedDate || !selectedTime || isLoading) &&
              styles.submitButtonDisabled,
          ]}
          onPress={handleReschedule}
          disabled={!selectedDate || !selectedTime || isLoading}
          activeOpacity={0.8}
        >
          <Text style={styles.submitButtonText}>
            {isLoading ? "Đang xử lý..." : "Xác nhận đổi lịch"}
          </Text>
        </TouchableOpacity>
      </View>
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
  currentAppointment: {
    marginBottom: 8,
  },
  currentLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: Theme.colors.textSecondary,
    marginBottom: 8,
  },
  currentCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: 16,
    borderLeftWidth: 3,
    borderLeftColor: Theme.colors.warning,
  },
  currentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  petInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  petAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Theme.colors.primary}15`,
    alignItems: "center",
    justifyContent: "center",
  },
  petName: {
    fontSize: 16,
    fontWeight: "600",
    color: Theme.colors.text,
  },
  petType: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
  },
  currentDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
  },
  arrowContainer: {
    alignItems: "center",
    paddingVertical: 16,
    gap: 4,
  },
  arrowText: {
    fontSize: 14,
    fontWeight: "500",
    color: Theme.colors.primary,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Theme.colors.text,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    marginBottom: 12,
  },
  datesContainer: {
    paddingVertical: 4,
    gap: 10,
  },
  dateItem: {
    width: 65,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: Theme.radius.lg,
    backgroundColor: Theme.colors.surface,
    alignItems: "center",
    marginRight: 10,
    position: "relative",
  },
  dateItemSelected: {
    backgroundColor: Theme.colors.primary,
  },
  dateItemToday: {
    borderWidth: 2,
    borderColor: Theme.colors.primary,
  },
  dateDayName: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    marginBottom: 4,
  },
  dateDayNumber: {
    fontSize: 18,
    fontWeight: "600",
    color: Theme.colors.text,
    marginBottom: 2,
  },
  dateMonth: {
    fontSize: 11,
    color: Theme.colors.textSecondary,
  },
  dateTextSelected: {
    color: "#fff",
  },
  todayDot: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Theme.colors.primary,
  },
  timeSlotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  noSlotsText: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    marginVertical: 20,
    width: "100%",
  },
  timeSlot: {
    width: "22%",
    paddingVertical: 12,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.surface,
    alignItems: "center",
  },
  timeSlotUnavailable: {
    backgroundColor: Theme.colors.border,
    opacity: 0.5,
  },
  timeSlotSelected: {
    backgroundColor: Theme.colors.primary,
  },
  timeSlotText: {
    fontSize: 14,
    fontWeight: "500",
    color: Theme.colors.text,
  },
  timeSlotTextUnavailable: {
    color: Theme.colors.textTertiary,
    textDecorationLine: "line-through",
  },
  timeSlotTextSelected: {
    color: "#fff",
  },
  summaryCard: {
    backgroundColor: `${Theme.colors.success}10`,
    borderRadius: Theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: `${Theme.colors.success}30`,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Theme.colors.success,
  },
  summaryContent: {
    gap: 8,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  summaryText: {
    fontSize: 15,
    color: Theme.colors.text,
    fontWeight: "500",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: Theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.border,
  },
  submitButton: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: 16,
    borderRadius: Theme.radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonDisabled: {
    backgroundColor: Theme.colors.border,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
} as const;
