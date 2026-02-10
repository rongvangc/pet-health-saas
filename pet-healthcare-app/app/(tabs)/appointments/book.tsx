import { Text } from "@/components/Themed";
import { Avatar, Input } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { useCreateAppointment } from "@/lib/hooks/useAppointments";
import { useClinics } from "@/lib/hooks/useClinics";
import { usePets } from "@/lib/hooks/usePets";
import { Clinic, Pet } from "@/lib/types";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  Apple,
  ArrowLeft,
  CheckCircle,
  Clock,
  FileText,
  Heart,
  MapPin,
  MoreHorizontal,
  PawPrint,
  Pill,
  Salad,
  Sparkles,
  Star,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

const TIME_SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
];

const REASONS = [
  {
    id: "1",
    label: "Khám tổng quát",
    Icon: Apple,
    type: "checkup",
    color: "#10B981",
  },
  {
    id: "2",
    label: "Tiêm phòng",
    Icon: Pill,
    type: "vaccination",
    color: "#F59E0B",
  },
  {
    id: "3",
    label: "Khám bệnh",
    Icon: Heart,
    type: "consultation",
    color: "#EF4444",
  },
  {
    id: "4",
    label: "Tư vấn dinh dưỡng",
    Icon: Salad,
    type: "consultation",
    color: "#8B5CF6",
  },
  {
    id: "5",
    label: "Vệ sinh / Spa",
    Icon: Sparkles,
    type: "grooming",
    color: "#EC4899",
  },
  {
    id: "6",
    label: "Khác",
    Icon: MoreHorizontal,
    type: "consultation",
    color: "#6B7280",
  },
];

export default function BookAppointmentScreen() {
  const { data: petsData } = usePets();
  const { data: clinicsData } = useClinics();
  const createAppointment = useCreateAppointment();

  const [step, setStep] = useState(1);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const pets = Array.isArray(petsData) ? petsData : [];
  const clinics = Array.isArray(clinicsData) ? clinicsData : [];

  // Generate next 14 days
  const dates = Array.from({ length: 14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return date;
  });

  const formatDayName = (date: Date) => {
    return date.toLocaleDateString("vi-VN", { weekday: "short" });
  };

  const handleSubmit = async () => {
    if (
      !selectedPet ||
      !selectedClinic ||
      !selectedDate ||
      !selectedTime ||
      !selectedReason
    ) {
      Alert.alert("Thiếu thông tin", "Vui lòng điền đầy đủ thông tin");
      return;
    }

    try {
      const scheduledAt = new Date(selectedDate);
      const [hours, minutes] = selectedTime.split(":");
      scheduledAt.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      await createAppointment.mutateAsync({
        petId: selectedPet.id,
        scheduledAt: scheduledAt.toISOString(),
        type:
          REASONS.find((r) => r.id === selectedReason)?.type || "consultation",
        durationMinutes: 30,
        reason:
          REASONS.find((r) => r.id === selectedReason)?.label ||
          "Khám tổng quát",
        notes,
      });

      Alert.alert(
        "Đặt lịch thành công!",
        "Lịch hẹn của bạn đang chờ xác nhận từ phòng khám.",
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (error) {
      Alert.alert("Lỗi", "Không thể đặt lịch. Vui lòng thử lại.");
    }
  };

  const canContinue = () => {
    switch (step) {
      case 1:
        return selectedPet !== null;
      case 2:
        return selectedClinic !== null;
      case 3:
        return selectedDate !== null && selectedTime !== null;
      case 4:
        return selectedReason !== null;
      default:
        return false;
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View>
            <View className="mb-8">
              <Text
                className="text-3xl font-black text-text"
                style={{ letterSpacing: -0.8 }}
              >
                Chọn Thú Cưng
              </Text>
              <Text className="text-base text-gray-500 mt-2 font-medium">
                Bé yêu nào cần chăm sóc hôm nay?
              </Text>
            </View>

            <View className="gap-4">
              {pets.map((pet: Pet) => {
                const isSelected = selectedPet?.id === pet.id;
                return (
                  <TouchableOpacity
                    key={pet.id}
                    onPress={() => setSelectedPet(pet)}
                    activeOpacity={0.7}
                    style={{
                      backgroundColor: isSelected ? "#FF6B3515" : "#fff",
                      borderRadius: 18,
                      padding: 18,
                      flexDirection: "row",
                      alignItems: "center",
                      borderWidth: 2.5,
                      borderColor: isSelected ? "#FF6B35" : "#E5E7EB",
                      shadowColor: isSelected ? "#FF6B35" : "#000",
                      shadowOffset: { width: 0, height: isSelected ? 8 : 2 },
                      shadowOpacity: isSelected ? 0.25 : 0.08,
                      shadowRadius: isSelected ? 16 : 8,
                      elevation: isSelected ? 8 : 2,
                    }}
                  >
                    <View
                      style={{
                        width: 70,
                        height: 70,
                        borderRadius: 16,
                        overflow: "hidden",
                        backgroundColor: "#F3F4F6",
                        borderWidth: isSelected ? 2 : 0,
                        borderColor: "#FF6B35",
                      }}
                    >
                      <Avatar
                        source={
                          pet.photoUrl ? { uri: pet.photoUrl } : undefined
                        }
                        fallback={pet.name[0]}
                        size="lg"
                      />
                    </View>
                    <View className="flex-1 ml-5">
                      <Text
                        className="font-bold text-text"
                        style={{
                          fontSize: 17,
                          letterSpacing: -0.3,
                          marginBottom: 4,
                        }}
                      >
                        {pet.name}
                      </Text>
                      <Text
                        className="text-sm text-gray-500 font-medium"
                        style={{ letterSpacing: -0.2 }}
                      >
                        {pet.species}
                        {pet.breed && ` • ${pet.breed}`}
                      </Text>
                    </View>
                    {isSelected && (
                      <View
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 16,
                          backgroundColor: "#FF6B35",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <CheckCircle size={24} color="#fff" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {pets.length === 0 && (
              <View
                style={{
                  backgroundColor: "#FFF5F0",
                  borderRadius: 18,
                  borderWidth: 2,
                  borderColor: "#FF6B3520",
                  padding: 32,
                  alignItems: "center",
                }}
              >
                <PawPrint
                  size={48}
                  color="#FF6B35"
                  style={{ marginBottom: 12 }}
                />
                <Text
                  className="text-lg font-bold text-gray-700 text-center mb-2"
                  style={{ letterSpacing: -0.3 }}
                >
                  Chưa có thú cưng nào
                </Text>
                <Text className="text-sm text-gray-500 text-center mb-6">
                  Thêm thú cưng của bạn để bắt đầu
                </Text>
                <TouchableOpacity
                  onPress={() => router.push("/pets/add" as any)}
                  style={{
                    backgroundColor: "#FF6B35",
                    paddingHorizontal: 24,
                    paddingVertical: 12,
                    borderRadius: 12,
                  }}
                >
                  <Text
                    style={{
                      color: "#fff",
                      fontWeight: "700",
                      fontSize: 15,
                      letterSpacing: -0.2,
                    }}
                  >
                    + Thêm Thú Cưng
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );

      case 2:
        return (
          <View>
            <View className="mb-8">
              <Text
                className="text-3xl font-black text-text"
                style={{ letterSpacing: -0.8 }}
              >
                Chọn Phòng Khám
              </Text>
              <Text className="text-base text-gray-500 mt-2 font-medium">
                Nơi nào gần bạn nhất?
              </Text>
            </View>

            <View className="gap-4">
              {clinics.map((clinic: Clinic) => {
                const isSelected = selectedClinic?.id === clinic.id;
                return (
                  <TouchableOpacity
                    key={clinic.id}
                    onPress={() => setSelectedClinic(clinic)}
                    activeOpacity={0.7}
                    style={{
                      backgroundColor: isSelected ? "#FF6B3515" : "#fff",
                      borderRadius: 18,
                      padding: 20,
                      borderWidth: 2.5,
                      borderColor: isSelected ? "#FF6B35" : "#E5E7EB",
                      shadowColor: isSelected ? "#FF6B35" : "#000",
                      shadowOffset: { width: 0, height: isSelected ? 8 : 2 },
                      shadowOpacity: isSelected ? 0.25 : 0.08,
                      shadowRadius: isSelected ? 16 : 8,
                      elevation: isSelected ? 8 : 2,
                    }}
                  >
                    <View className="flex-row items-start justify-between mb-3">
                      <View className="flex-1">
                        <Text
                          className="font-black text-text"
                          style={{
                            fontSize: 17,
                            letterSpacing: -0.3,
                            marginBottom: 6,
                          }}
                        >
                          {clinic.name}
                        </Text>
                      </View>
                      {isSelected && (
                        <View
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: "#FF6B35",
                            alignItems: "center",
                            justifyContent: "center",
                            marginLeft: 12,
                          }}
                        >
                          <CheckCircle size={20} color="#fff" />
                        </View>
                      )}
                    </View>

                    <View className="flex-row items-center gap-2.5 mb-3">
                      <MapPin
                        size={16}
                        color="#FF6B35"
                        style={{ marginTop: 2 }}
                      />
                      <Text className="text-sm text-gray-600 font-medium flex-1">
                        {clinic.address || "Chưa có địa chỉ"}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-4">
                      <View className="flex-row items-center gap-1.5">
                        <Star size={15} color="#FBBF24" fill="#FBBF24" />
                        <Text className="text-sm font-bold text-gray-700">
                          4.5
                        </Text>
                        <Text className="text-xs text-gray-500 ml-1">
                          (128 đánh giá)
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {clinics.length === 0 && (
              <View
                style={{
                  backgroundColor: "#FFF5F0",
                  borderRadius: 18,
                  borderWidth: 2,
                  borderColor: "#FF6B3520",
                  padding: 32,
                  alignItems: "center",
                }}
              >
                <MapPin
                  size={48}
                  color="#FF6B35"
                  style={{ marginBottom: 12 }}
                />
                <Text
                  className="text-lg font-bold text-gray-700 text-center mb-2"
                  style={{ letterSpacing: -0.3 }}
                >
                  Không tìm thấy phòng khám
                </Text>
                <Text className="text-sm text-gray-500 text-center">
                  Vui lòng thử lại sau
                </Text>
              </View>
            )}
          </View>
        );

      case 3:
        return (
          <View>
            <View className="mb-8">
              <Text
                className="text-3xl font-black text-text"
                style={{ letterSpacing: -0.8 }}
              >
                Chọn Ngày & Giờ
              </Text>
              <Text className="text-base text-gray-500 mt-2 font-medium">
                Khi nào thuận tiện cho bạn?
              </Text>
            </View>

            <View>
              <Text
                className="font-bold text-text mb-4"
                style={{ fontSize: 16, letterSpacing: -0.2 }}
              >
                📅 Ngày khám
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-10"
                contentContainerStyle={{ gap: 12, paddingBottom: 4 }}
              >
                {dates.map((date, index) => {
                  const isSelected =
                    selectedDate?.toDateString() === date.toDateString();
                  const isToday =
                    date.toDateString() === new Date().toDateString();

                  return (
                    <TouchableOpacity
                      key={index}
                      onPress={() => setSelectedDate(date)}
                      activeOpacity={0.7}
                      style={{
                        width: 90,
                        backgroundColor: isSelected ? "#FF6B35" : "#fff",
                        borderRadius: 16,
                        padding: 14,
                        alignItems: "center",
                        justifyContent: "center",
                        borderWidth: isSelected ? 0 : 2,
                        borderColor: "#E5E7EB",
                        shadowColor: isSelected ? "#FF6B35" : "#000",
                        shadowOpacity: isSelected ? 0.3 : 0.06,
                        shadowRadius: isSelected ? 12 : 6,
                        elevation: isSelected ? 6 : 1,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "700",
                          color: isSelected ? "#fff" : "#9CA3AF",
                          marginBottom: 6,
                          letterSpacing: -0.1,
                        }}
                      >
                        {isToday
                          ? "HÔM NAY"
                          : formatDayName(date).toUpperCase()}
                      </Text>
                      <Text
                        style={{
                          fontSize: 24,
                          fontWeight: "900",
                          color: isSelected ? "#fff" : "#1F2937",
                          marginBottom: 4,
                        }}
                      >
                        {date.getDate()}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: isSelected
                            ? "rgba(255,255,255,0.8)"
                            : "#9CA3AF",
                          fontWeight: "600",
                        }}
                      >
                        Tháng {date.getMonth() + 1}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text
                className="font-bold text-text mb-4"
                style={{ fontSize: 16, letterSpacing: -0.2 }}
              >
                🕐 Giờ khám
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 10,
                  justifyContent: "space-between",
                }}
              >
                {TIME_SLOTS.map((time) => {
                  const isSelected = selectedTime === time;
                  return (
                    <TouchableOpacity
                      key={time}
                      onPress={() => setSelectedTime(time)}
                      activeOpacity={0.7}
                      style={{
                        width: (width - 40 - 10 * 2) / 3,
                        backgroundColor: isSelected ? "#FF6B35" : "#fff",
                        borderRadius: 14,
                        paddingVertical: 14,
                        paddingHorizontal: 8,
                        alignItems: "center",
                        justifyContent: "center",
                        borderWidth: isSelected ? 0 : 2,
                        borderColor: "#E5E7EB",
                        shadowColor: isSelected ? "#FF6B35" : "#000",
                        shadowOpacity: isSelected ? 0.25 : 0.05,
                        shadowRadius: isSelected ? 10 : 4,
                        elevation: isSelected ? 4 : 1,
                      }}
                    >
                      <Clock
                        size={18}
                        color={isSelected ? "#fff" : "#FF6B35"}
                        style={{ marginBottom: 4 }}
                      />
                      <Text
                        style={{
                          fontSize: 15,
                          fontWeight: "800",
                          color: isSelected ? "#fff" : "#1F2937",
                          letterSpacing: -0.2,
                        }}
                      >
                        {time}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        );

      case 4:
        return (
          <View>
            <View className="mb-8">
              <Text
                className="text-3xl font-black text-text"
                style={{ letterSpacing: -0.8 }}
              >
                Lý Do Khám
              </Text>
              <Text className="text-base text-gray-500 mt-2 font-medium">
                Hôm nay chúng ta cần giúp gì cho bé?
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 12,
                marginBottom: 24,
                justifyContent: "space-between",
              }}
            >
              {REASONS.map((reason) => {
                const isSelected = selectedReason === reason.id;
                const Icon = reason.Icon;
                return (
                  <TouchableOpacity
                    key={reason.id}
                    onPress={() => setSelectedReason(reason.id)}
                    activeOpacity={0.7}
                    style={{
                      width: (width - 44) / 2,
                      backgroundColor: isSelected ? reason.color : "#fff",
                      borderRadius: 18,
                      padding: 18,
                      alignItems: "center",
                      borderWidth: isSelected ? 0 : 2,
                      borderColor: "#E5E7EB",
                      shadowColor: isSelected ? reason.color : "#000",
                      shadowOpacity: isSelected ? 0.35 : 0.08,
                      shadowRadius: isSelected ? 16 : 8,
                      elevation: isSelected ? 8 : 2,
                    }}
                  >
                    <View
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 16,
                        backgroundColor: isSelected
                          ? "rgba(255,255,255,0.25)"
                          : reason.color + "20",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 14,
                      }}
                    >
                      <Icon
                        size={32}
                        color={isSelected ? "#fff" : reason.color}
                      />
                    </View>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: "700",
                        color: isSelected ? "#fff" : "#1F2937",
                        textAlign: "center",
                        letterSpacing: -0.2,
                      }}
                    >
                      {reason.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View
              style={{
                backgroundColor: "#fff",
                borderRadius: 18,
                borderWidth: 2,
                borderColor: "#E5E7EB",
                padding: 20,
              }}
            >
              <View className="flex-row items-center gap-3 mb-4">
                <View
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    backgroundColor: "#FF6B3515",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <FileText size={22} color="#FF6B35" />
                </View>
                <Text
                  className="font-black text-text"
                  style={{ fontSize: 16, letterSpacing: -0.2 }}
                >
                  Ghi chú thêm
                </Text>
              </View>
              <Input
                value={notes}
                onChangeText={setNotes}
                placeholder="Mô tả triệu chứng hoặc yêu cầu đặc biệt..."
                multiline
                numberOfLines={4}
              />
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: "#F8F9FE" }}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Premium Gradient Header */}
        <LinearGradient
          colors={["#FF6B35", "#FF8557", "#FFA07A"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingTop: 50,
            paddingBottom: 30,
            paddingHorizontal: 20,
            shadowColor: "#FF6B35",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
            elevation: 6,
          }}
        >
          <View className="flex-row items-center justify-between">
            <TouchableOpacity
              className="w-10 h-10 rounded-lg items-center justify-center"
              style={{
                backgroundColor: "rgba(255,255,255,0.2)",
              }}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <ArrowLeft size={22} color="#fff" />
            </TouchableOpacity>
            <View className="flex-1 ml-4">
              <Text
                className="text-2xl font-bold text-white"
                style={{ letterSpacing: -0.5 }}
              >
                Đặt Lịch Khám
              </Text>
            </View>
          </View>

          {/* Step Indicator Badges */}
          <View className="flex-row gap-2 mt-5">
            {[1, 2, 3, 4].map((s) => (
              <View
                key={s}
                style={{
                  flex: 1,
                  height: 5,
                  borderRadius: 3,
                  backgroundColor:
                    s <= step
                      ? "rgba(255,255,255,0.9)"
                      : "rgba(255,255,255,0.25)",
                }}
              />
            ))}
          </View>
        </LinearGradient>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            padding: 20,
            paddingBottom: 180,
          }}
          showsVerticalScrollIndicator={false}
        >
          {renderStep()}
        </ScrollView>

        {/* Modern Bottom Navigation */}
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            paddingHorizontal: 20,
            paddingVertical: 16,
            backgroundColor: "#fff",
            borderTopWidth: 1,
            borderTopColor: "#E5E7EB",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -3 },
            shadowOpacity: 0.08,
            shadowRadius: 12,
            elevation: 12,
          }}
        >
          <View className="flex-row gap-3">
            {step > 1 && (
              <TouchableOpacity
                onPress={() => setStep(step - 1)}
                className="flex-1 py-3.5 rounded-xl items-center"
                style={{
                  borderWidth: 1.5,
                  borderColor: "#D1D5DB",
                  backgroundColor: "#F9FAFB",
                }}
                activeOpacity={0.7}
              >
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: "600",
                    color: "#4B5563",
                  }}
                >
                  Quay lại
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={step < 4 ? () => setStep(step + 1) : handleSubmit}
              disabled={!canContinue() || createAppointment.isPending}
              className={step > 1 ? "flex-[2]" : "flex-1"}
              style={{
                paddingVertical: 14,
                borderRadius: 12,
                backgroundColor: canContinue() ? "#FF6B35" : "#D1D5DB",
                justifyContent: "center",
                alignItems: "center",
                shadowColor: "#FF6B35",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: canContinue() ? 0.3 : 0,
                shadowRadius: 8,
                elevation: 4,
              }}
              activeOpacity={0.85}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "700",
                  color: "#fff",
                  letterSpacing: -0.2,
                }}
              >
                {createAppointment.isPending
                  ? "Đang xử lý..."
                  : step < 4
                    ? "Tiếp tục"
                    : "Xác Nhận"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

