import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Avatar, Badge, Button, Card } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
    Alert,
    ScrollView,
    Share,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Prescription {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string;
}

interface LabResult {
  id: string;
  name: string;
  value: string;
  unit: string;
  reference: string;
  status: "normal" | "high" | "low";
}

const RECORD_TYPE_CONFIG = {
  checkup: {
    label: "Khám tổng quát",
    icon: "fitness-outline" as const,
    color: Theme.colors.accent.blue,
    bgColor: Theme.colors.accent.blue + "15",
  },
  vaccination: {
    label: "Tiêm phòng",
    icon: "medkit-outline" as const,
    color: Theme.colors.success,
    bgColor: Theme.colors.success + "15",
  },
  surgery: {
    label: "Phẫu thuật",
    icon: "cut-outline" as const,
    color: Theme.colors.error,
    bgColor: Theme.colors.error + "15",
  },
  test: {
    label: "Xét nghiệm",
    icon: "flask-outline" as const,
    color: Theme.colors.accent.purple,
    bgColor: Theme.colors.accent.purple + "15",
  },
  treatment: {
    label: "Điều trị",
    icon: "bandage-outline" as const,
    color: Theme.colors.accent.orange,
    bgColor: Theme.colors.accent.orange + "15",
  },
};

// Mock data
const MOCK_RECORD = {
  id: "1",
  petId: "1",
  petName: "Miu",
  petSpecies: "Mèo",
  petBreed: "Mèo Anh lông ngắn",
  type: "vaccination" as const,
  title: "Tiêm phòng dại định kỳ",
  clinicName: "Pet Care Clinic",
  clinicAddress: "123 Nguyễn Văn Linh, Q.7, TP.HCM",
  doctorName: "BS. Nguyễn Văn An",
  date: "2024-01-15",
  time: "10:30",
  diagnosis: "Thú cưng khỏe mạnh, đủ điều kiện tiêm phòng",
  notes:
    "Tiêm vaccine dại đợt 2. Tiêm nhắc lại sau 1 năm. Theo dõi phản ứng sau tiêm trong 24h.",
  weight: "4.2kg",
  temperature: "38.5°C",
  heartRate: "120 bpm",
  nextAppointment: "2025-01-15",
};

const MOCK_PRESCRIPTIONS: Prescription[] = [
  {
    id: "1",
    name: "Vaccine Rabies",
    dosage: "1ml",
    frequency: "Tiêm 1 lần",
    duration: "Nhắc lại sau 1 năm",
  },
];

const MOCK_LAB_RESULTS: LabResult[] = [
  {
    id: "1",
    name: "WBC",
    value: "12.5",
    unit: "10^9/L",
    reference: "5.5-19.5",
    status: "normal",
  },
  {
    id: "2",
    name: "RBC",
    value: "8.2",
    unit: "10^12/L",
    reference: "5.0-10.0",
    status: "normal",
  },
  {
    id: "3",
    name: "HGB",
    value: "14.5",
    unit: "g/dL",
    reference: "9.0-15.0",
    status: "normal",
  },
];

export default function RecordDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const record = MOCK_RECORD;
  const typeConfig = RECORD_TYPE_CONFIG[record.type];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Hồ sơ y tế: ${record.title}\nThú cưng: ${record.petName}\nNgày: ${formatDate(record.date)}\nPhòng khám: ${record.clinicName}`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleDownload = () => {
    Alert.alert("Thông báo", "Tính năng tải PDF đang được phát triển");
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <LinearGradient
        colors={[Theme.colors.primary, Theme.colors.primaryLight]}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chi Tiết Hồ Sơ</Text>
          <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
            <Ionicons name="share-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Record Type Badge */}
        <View style={styles.typeBadgeContainer}>
          <View
            style={[styles.typeBadge, { backgroundColor: typeConfig.bgColor }]}
          >
            <Ionicons
              name={typeConfig.icon}
              size={24}
              color={typeConfig.color}
            />
            <Text style={[styles.typeBadgeText, { color: typeConfig.color }]}>
              {typeConfig.label}
            </Text>
          </View>
        </View>

        {/* Title Card */}
        <Card variant="elevated" style={styles.titleCard}>
          <Text style={styles.recordTitle}>{record.title}</Text>
          <View style={styles.dateRow}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color={Theme.colors.textSecondary}
            />
            <Text style={styles.dateText}>
              {formatDate(record.date)} - {record.time}
            </Text>
          </View>
        </Card>

        {/* Pet Info */}
        <Card variant="elevated" style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="paw" size={20} color={Theme.colors.primary} />
            <Text style={styles.sectionTitle}>Thông Tin Thú Cưng</Text>
          </View>
          <TouchableOpacity
            style={styles.petCard}
            onPress={() => router.push(`/pets/${record.petId}` as any)}
          >
            <Avatar size="lg" fallback={record.petName[0]} />
            <View style={styles.petInfo}>
              <Text style={styles.petName}>{record.petName}</Text>
              <Text style={styles.petBreed}>
                {record.petSpecies} • {record.petBreed}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Theme.colors.textTertiary}
            />
          </TouchableOpacity>
        </Card>

        {/* Vitals */}
        <Card variant="elevated" style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="heart" size={20} color={Theme.colors.primary} />
            <Text style={styles.sectionTitle}>Chỉ Số Sinh Tồn</Text>
          </View>
          <View style={styles.vitalsRow}>
            <View style={styles.vitalItem}>
              <View
                style={[
                  styles.vitalIcon,
                  { backgroundColor: Theme.colors.accent.blue + "15" },
                ]}
              >
                <Ionicons
                  name="scale-outline"
                  size={18}
                  color={Theme.colors.accent.blue}
                />
              </View>
              <Text style={styles.vitalValue}>{record.weight}</Text>
              <Text style={styles.vitalLabel}>Cân nặng</Text>
            </View>
            <View style={styles.vitalItem}>
              <View
                style={[
                  styles.vitalIcon,
                  { backgroundColor: Theme.colors.error + "15" },
                ]}
              >
                <Ionicons
                  name="thermometer-outline"
                  size={18}
                  color={Theme.colors.error}
                />
              </View>
              <Text style={styles.vitalValue}>{record.temperature}</Text>
              <Text style={styles.vitalLabel}>Nhiệt độ</Text>
            </View>
            <View style={styles.vitalItem}>
              <View
                style={[
                  styles.vitalIcon,
                  { backgroundColor: Theme.colors.success + "15" },
                ]}
              >
                <Ionicons
                  name="pulse-outline"
                  size={18}
                  color={Theme.colors.success}
                />
              </View>
              <Text style={styles.vitalValue}>{record.heartRate}</Text>
              <Text style={styles.vitalLabel}>Nhịp tim</Text>
            </View>
          </View>
        </Card>

        {/* Diagnosis */}
        <Card variant="elevated" style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="clipboard" size={20} color={Theme.colors.primary} />
            <Text style={styles.sectionTitle}>Chẩn Đoán</Text>
          </View>
          <Text style={styles.diagnosisText}>{record.diagnosis}</Text>
        </Card>

        {/* Prescriptions */}
        {MOCK_PRESCRIPTIONS.length > 0 && (
          <Card variant="elevated" style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="medical" size={20} color={Theme.colors.primary} />
              <Text style={styles.sectionTitle}>Đơn Thuốc / Vaccine</Text>
            </View>
            {MOCK_PRESCRIPTIONS.map((rx) => (
              <View key={rx.id} style={styles.prescriptionItem}>
                <View style={styles.rxIconContainer}>
                  <Ionicons
                    name="medkit"
                    size={18}
                    color={Theme.colors.success}
                  />
                </View>
                <View style={styles.rxInfo}>
                  <Text style={styles.rxName}>{rx.name}</Text>
                  <Text style={styles.rxDetails}>
                    {rx.dosage} • {rx.frequency}
                  </Text>
                  <Text style={styles.rxDuration}>{rx.duration}</Text>
                </View>
              </View>
            ))}
          </Card>
        )}

        {/* Lab Results */}
        {(record.type as string) === "test" && MOCK_LAB_RESULTS.length > 0 && (
          <Card variant="elevated" style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="flask" size={20} color={Theme.colors.primary} />
              <Text style={styles.sectionTitle}>Kết Quả Xét Nghiệm</Text>
            </View>
            {MOCK_LAB_RESULTS.map((result) => (
              <View key={result.id} style={styles.labResultItem}>
                <Text style={styles.labName}>{result.name}</Text>
                <View style={styles.labValueContainer}>
                  <Text
                    style={[
                      styles.labValue,
                      result.status === "high" && { color: Theme.colors.error },
                      result.status === "low" && {
                        color: Theme.colors.accent.blue,
                      },
                    ]}
                  >
                    {result.value} {result.unit}
                  </Text>
                  <Badge
                    variant={result.status === "normal" ? "success" : "error"}
                    size="sm"
                  >
                    {result.status === "normal"
                      ? "Bình thường"
                      : result.status === "high"
                        ? "Cao"
                        : "Thấp"}
                  </Badge>
                </View>
                <Text style={styles.labReference}>
                  Tham chiếu: {result.reference}
                </Text>
              </View>
            ))}
          </Card>
        )}

        {/* Notes */}
        {record.notes && (
          <Card variant="elevated" style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons
                name="document-text"
                size={20}
                color={Theme.colors.primary}
              />
              <Text style={styles.sectionTitle}>Ghi Chú</Text>
            </View>
            <Text style={styles.notesText}>{record.notes}</Text>
          </Card>
        )}

        {/* Clinic Info */}
        <Card variant="elevated" style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="business" size={20} color={Theme.colors.primary} />
            <Text style={styles.sectionTitle}>Phòng Khám</Text>
          </View>
          <Text style={styles.clinicName}>{record.clinicName}</Text>
          <Text style={styles.clinicAddress}>{record.clinicAddress}</Text>
          <Text style={styles.doctorName}>Bác sĩ: {record.doctorName}</Text>
        </Card>

        {/* Next Appointment */}
        {record.nextAppointment && (
          <Card variant="outlined" style={styles.nextAppointment}>
            <View style={styles.nextAppointmentContent}>
              <View style={styles.nextAppointmentIcon}>
                <Ionicons
                  name="calendar"
                  size={24}
                  color={Theme.colors.primary}
                />
              </View>
              <View style={styles.nextAppointmentInfo}>
                <Text style={styles.nextAppointmentLabel}>
                  Lịch hẹn tiếp theo
                </Text>
                <Text style={styles.nextAppointmentDate}>
                  {formatDate(record.nextAppointment)}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            variant="outline"
            onPress={handleDownload}
            leftIcon={
              <Ionicons
                name="download-outline"
                size={20}
                color={Theme.colors.primary}
              />
            }
            fullWidth
            style={styles.downloadBtn}
          >
            Tải PDF
          </Button>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.xl + Theme.spacing.md,
    borderBottomLeftRadius: Theme.radius.xl,
    borderBottomRightRadius: Theme.radius.xl,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: Theme.typography.size.lg,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
  },
  shareBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    flex: 1,
    marginTop: -Theme.spacing.xl,
  },
  typeBadgeContainer: {
    alignItems: "center",
    marginBottom: Theme.spacing.md,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.radius.round,
    ...Theme.shadows.sm,
  },
  typeBadgeText: {
    fontSize: Theme.typography.size.sm,
    fontWeight: Theme.typography.weight.semibold,
  },
  titleCard: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
  },
  recordTitle: {
    fontSize: Theme.typography.size.lg,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.sm,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
  },
  dateText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
  },
  section: {
    marginHorizontal: Theme.spacing.lg,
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
  },
  petInfo: {
    flex: 1,
    marginLeft: Theme.spacing.md,
  },
  petName: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
  },
  petBreed: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
  vitalsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  vitalItem: {
    alignItems: "center",
  },
  vitalIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.xs,
  },
  vitalValue: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
  },
  vitalLabel: {
    fontSize: Theme.typography.size.xs,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
  diagnosisText: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.textSecondary,
    lineHeight: 24,
  },
  prescriptionItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: Theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  rxIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Theme.colors.success + "15",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Theme.spacing.md,
  },
  rxInfo: {
    flex: 1,
  },
  rxName: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
  },
  rxDetails: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
  rxDuration: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.primary,
    marginTop: Theme.spacing.xs,
    fontWeight: Theme.typography.weight.medium,
  },
  labResultItem: {
    paddingVertical: Theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  labName: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.xs,
  },
  labValueContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Theme.spacing.xs,
  },
  labValue: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
  },
  labReference: {
    fontSize: Theme.typography.size.xs,
    color: Theme.colors.textTertiary,
  },
  notesText: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.textSecondary,
    lineHeight: 24,
  },
  clinicName: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
  },
  clinicAddress: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.xs,
  },
  doctorName: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weight.medium,
  },
  nextAppointment: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
    borderColor: Theme.colors.primary,
    backgroundColor: Theme.colors.primary + "08",
  },
  nextAppointmentContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  nextAppointmentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Theme.colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Theme.spacing.md,
  },
  nextAppointmentInfo: {
    flex: 1,
  },
  nextAppointmentLabel: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
  },
  nextAppointmentDate: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.primary,
    marginTop: Theme.spacing.xs,
  },
  actions: {
    paddingHorizontal: Theme.spacing.lg,
    marginTop: Theme.spacing.md,
  },
  downloadBtn: {
    marginBottom: Theme.spacing.sm,
  },
});
