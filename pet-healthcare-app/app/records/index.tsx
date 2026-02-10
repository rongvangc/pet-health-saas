import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Avatar, Card, EmptyState, Loading } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { useMedicalRecords, usePets } from "@/lib/hooks";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, StyleSheet, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface MedicalRecord {
  id: string;
  petId: string;
  petName: string;
  petAvatar?: string;
  type: "checkup" | "vaccination" | "surgery" | "test" | "treatment";
  title: string;
  clinicName: string;
  date: string;
  notes?: string;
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

const MOCK_RECORDS: MedicalRecord[] = [
  {
    id: "1",
    petId: "1",
    petName: "Miu",
    type: "vaccination",
    title: "Tiêm phòng dại định kỳ",
    clinicName: "Pet Care Clinic",
    date: "2024-01-15",
    notes: "Tiêm nhắc lại sau 1 năm",
  },
  {
    id: "2",
    petId: "1",
    petName: "Miu",
    type: "checkup",
    title: "Khám sức khỏe tổng quát",
    clinicName: "Pet Care Clinic",
    date: "2024-01-10",
  },
  {
    id: "3",
    petId: "2",
    petName: "Lucky",
    type: "test",
    title: "Xét nghiệm máu",
    clinicName: "Animal Hospital",
    date: "2024-01-08",
    notes: "Kết quả bình thường",
  },
  {
    id: "4",
    petId: "2",
    petName: "Lucky",
    type: "treatment",
    title: "Điều trị viêm da",
    clinicName: "Animal Hospital",
    date: "2023-12-20",
    notes: "Bôi thuốc 2 lần/ngày trong 2 tuần",
  },
];

export default function MedicalRecordsScreen() {
  const { data: petsData, isLoading: petsLoading } = usePets();
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);

  // Fetch medical records for selected pet
  const { data: medicalRecordsData, isLoading: recordsLoading } =
    useMedicalRecords(selectedPetId || undefined);

  const pets = petsData || [];

  // Map API medical records to component format
  const filteredRecords = useMemo(() => {
    if (!medicalRecordsData) return [];

    return Array.isArray(medicalRecordsData)
      ? medicalRecordsData.map((record: any) => ({
          id: record.id,
          petId: record.petId,
          petName: record.petName || "N/A",
          type: record.recordType?.toLowerCase() || "checkup",
          title: record.title || record.diagnosis || "Bản ghi y tế",
          clinicName: record.clinicName || "Phòng khám",
          date: record.date || record.createdAt,
          notes: record.notes || record.diagnosis,
        }))
      : [];
  }, [medicalRecordsData]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const renderPetFilter = () => (
    <View style={styles.filterContainer}>
      <FlatList
        data={[{ id: null, name: "Tất cả" }, ...pets]}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id?.toString() || "all"}
        contentContainerStyle={styles.filterList}
        renderItem={({ item }) => {
          const isSelected = selectedPetId === item.id;
          return (
            <TouchableOpacity
              style={[styles.filterChip, isSelected && styles.filterChipActive]}
              onPress={() => setSelectedPetId(item.id)}
            >
              {item.id ? (
                <Avatar
                  size="xs"
                  source={item.photoUrl ? { uri: item.photoUrl } : undefined}
                  fallback={item.name?.[0] || "P"}
                />
              ) : (
                <Ionicons
                  name="paw"
                  size={16}
                  color={isSelected ? "#fff" : Theme.colors.textSecondary}
                />
              )}
              <Text
                style={[
                  styles.filterText,
                  isSelected && styles.filterTextActive,
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );

  const renderRecordCard = ({ item }: { item: MedicalRecord }) => {
    const typeConfig = RECORD_TYPE_CONFIG[item.type];

    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => router.push(`/records/${item.id}` as any)}
      >
        <Card variant="elevated" style={styles.recordCard}>
          <View style={styles.recordHeader}>
            <View
              style={[styles.typeIcon, { backgroundColor: typeConfig.bgColor }]}
            >
              <Ionicons
                name={typeConfig.icon}
                size={20}
                color={typeConfig.color}
              />
            </View>
            <View style={styles.recordInfo}>
              <Text style={styles.recordTitle}>{item.title}</Text>
              <View style={styles.recordMeta}>
                <View
                  style={[
                    styles.typeTag,
                    { backgroundColor: typeConfig.bgColor },
                  ]}
                >
                  <Text style={{ color: typeConfig.color, fontSize: 10 }}>
                    {typeConfig.label}
                  </Text>
                </View>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Theme.colors.textTertiary}
            />
          </View>

          <View style={styles.recordBody}>
            <View style={styles.recordRow}>
              <Ionicons
                name="paw-outline"
                size={14}
                color={Theme.colors.textSecondary}
              />
              <Text style={styles.recordRowText}>{item.petName}</Text>
            </View>
            <View style={styles.recordRow}>
              <Ionicons
                name="business-outline"
                size={14}
                color={Theme.colors.textSecondary}
              />
              <Text style={styles.recordRowText}>{item.clinicName}</Text>
            </View>
            <View style={styles.recordRow}>
              <Ionicons
                name="calendar-outline"
                size={14}
                color={Theme.colors.textSecondary}
              />
              <Text style={styles.recordRowText}>{formatDate(item.date)}</Text>
            </View>
          </View>

          {item.notes && (
            <View style={styles.notesContainer}>
              <Text style={styles.notesText} numberOfLines={2}>
                📝 {item.notes}
              </Text>
            </View>
          )}
        </Card>
      </TouchableOpacity>
    );
  };

  if (petsLoading || (selectedPetId && recordsLoading)) {
    return <Loading text="Đang tải hồ sơ y tế..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <LinearGradient
        colors={[Theme.colors.primary, Theme.colors.primaryLight]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Hồ Sơ Y Tế</Text>
          <TouchableOpacity style={styles.searchBtn}>
            <Ionicons name="search" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Pet Filter */}
      {renderPetFilter()}

      {/* Summary Cards */}
      <View style={styles.summaryRow}>
        <Card variant="outlined" style={styles.summaryCard}>
          <View
            style={[
              styles.summaryIcon,
              { backgroundColor: Theme.colors.success + "15" },
            ]}
          >
            <Ionicons name="medkit" size={20} color={Theme.colors.success} />
          </View>
          <Text style={styles.summaryNumber}>
            {MOCK_RECORDS.filter((r) => r.type === "vaccination").length}
          </Text>
          <Text style={styles.summaryLabel}>Tiêm phòng</Text>
        </Card>
        <Card variant="outlined" style={styles.summaryCard}>
          <View
            style={[
              styles.summaryIcon,
              { backgroundColor: Theme.colors.accent.blue + "15" },
            ]}
          >
            <Ionicons
              name="fitness"
              size={20}
              color={Theme.colors.accent.blue}
            />
          </View>
          <Text style={styles.summaryNumber}>
            {MOCK_RECORDS.filter((r) => r.type === "checkup").length}
          </Text>
          <Text style={styles.summaryLabel}>Khám tổng quát</Text>
        </Card>
        <Card variant="outlined" style={styles.summaryCard}>
          <View
            style={[
              styles.summaryIcon,
              { backgroundColor: Theme.colors.accent.purple + "15" },
            ]}
          >
            <Ionicons
              name="flask"
              size={20}
              color={Theme.colors.accent.purple}
            />
          </View>
          <Text style={styles.summaryNumber}>
            {MOCK_RECORDS.filter((r) => r.type === "test").length}
          </Text>
          <Text style={styles.summaryLabel}>Xét nghiệm</Text>
        </Card>
      </View>

      {/* Records List */}
      <FlatList
        data={filteredRecords}
        keyExtractor={(item) => item.id}
        renderItem={renderRecordCard}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="document-text-outline"
            title="Chưa có hồ sơ y tế"
            description="Hồ sơ y tế sẽ xuất hiện ở đây sau mỗi lần khám"
          />
        }
      />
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
    paddingBottom: Theme.spacing.xl,
    borderBottomLeftRadius: Theme.radius.xl,
    borderBottomRightRadius: Theme.radius.xl,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: Theme.typography.size.xl,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
  },
  searchBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  filterContainer: {
    marginTop: -Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
  },
  filterList: {
    paddingHorizontal: Theme.spacing.lg,
    gap: Theme.spacing.sm,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xs,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.shadows.sm,
  },
  filterChipActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  filterText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    fontWeight: Theme.typography.weight.medium,
  },
  filterTextActive: {
    color: "#fff",
  },
  summaryRow: {
    flexDirection: "row",
    paddingHorizontal: Theme.spacing.lg,
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  summaryCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Theme.spacing.md,
  },
  summaryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.xs,
  },
  summaryNumber: {
    fontSize: Theme.typography.size.lg,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
  },
  summaryLabel: {
    fontSize: Theme.typography.size.xs,
    color: Theme.colors.textSecondary,
  },
  listContainer: {
    padding: Theme.spacing.lg,
    paddingTop: 0,
  },
  recordCard: {
    marginBottom: Theme.spacing.md,
  },
  recordHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Theme.spacing.md,
  },
  typeIcon: {
    width: 44,
    height: 44,
    borderRadius: Theme.radius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Theme.spacing.md,
  },
  recordInfo: {
    flex: 1,
  },
  recordTitle: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
  },
  recordMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
  },
  typeTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Theme.radius.xs,
  },
  recordBody: {
    paddingLeft: 56,
    gap: Theme.spacing.xs,
  },
  recordRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
  },
  recordRowText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
  },
  notesContainer: {
    marginTop: Theme.spacing.md,
    marginLeft: 56,
    padding: Theme.spacing.sm,
    backgroundColor: Theme.colors.accent.yellow + "10",
    borderRadius: Theme.radius.md,
  },
  notesText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    fontStyle: "italic",
  },
});
