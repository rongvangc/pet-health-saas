import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Badge, Card, Loading } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { useClinics } from "@/lib/hooks/useClinics";
import { Clinic } from "@/lib/types";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
    Dimensions,
    RefreshControl,
    ScrollView,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const FILTERS = [
  { key: "all", label: "Tất cả" },
  { key: "nearby", label: "Gần tôi" },
  { key: "top_rated", label: "Đánh giá cao" },
  { key: "24h", label: "Mở 24h" },
];

export default function ClinicsScreen() {
  const { data: clinicsData, isLoading, refetch } = useClinics();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const clinics = Array.isArray(clinicsData) ? clinicsData : [];

  const filteredClinics = clinics.filter(
    (clinic: Clinic) =>
      clinic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      clinic.address?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (isLoading) {
    return <Loading text="Đang tìm kiếm phòng khám..." />;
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
        <Text style={styles.headerTitle}>Phòng Khám</Text>
        <Text style={styles.headerSubtitle}>Tìm phòng khám gần bạn</Text>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color={Theme.colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm theo tên, địa chỉ..."
            placeholderTextColor={Theme.colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons
                name="close-circle"
                size={20}
                color={Theme.colors.textTertiary}
              />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
        >
          {FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterChip,
                activeFilter === filter.key && styles.filterChipActive,
              ]}
              onPress={() => setActiveFilter(filter.key)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === filter.key && styles.filterTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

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
        {/* Results Count */}
        <Text style={styles.resultsCount}>
          {filteredClinics.length} phòng khám được tìm thấy
        </Text>

        {filteredClinics.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons
                name="business-outline"
                size={64}
                color={Theme.colors.textTertiary}
              />
            </View>
            <Text style={styles.emptyTitle}>Không tìm thấy phòng khám</Text>
            <Text style={styles.emptyDescription}>
              Thử tìm kiếm với từ khóa khác hoặc thay đổi bộ lọc
            </Text>
          </View>
        ) : (
          filteredClinics.map((clinic: Clinic) => (
            <TouchableOpacity
              key={clinic.id}
              activeOpacity={0.8}
              onPress={() => router.push(`/clinics/${clinic.id}` as any)}
            >
              <Card variant="elevated" style={styles.clinicCard}>
                {/* Clinic Image Placeholder */}
                <View style={styles.clinicImage}>
                  <LinearGradient
                    colors={[
                      Theme.colors.primary + "30",
                      Theme.colors.primaryLight + "20",
                    ]}
                    style={styles.imagePlaceholder}
                  >
                    <Ionicons
                      name="medical"
                      size={40}
                      color={Theme.colors.primary}
                    />
                  </LinearGradient>
                  {/* Mock 24h badge - in real app, this would come from clinic.is24Hours or operatingHours */}
                  <Badge variant="success" size="sm" style={styles.badge24h}>
                    24h
                  </Badge>
                </View>

                <View style={styles.clinicInfo}>
                  <Text style={styles.clinicName}>{clinic.name}</Text>

                  <View style={styles.clinicMeta}>
                    <View style={styles.ratingContainer}>
                      <Ionicons
                        name="star"
                        size={14}
                        color={Theme.colors.accent.yellow}
                      />
                      <Text style={styles.ratingText}>4.5</Text>
                      <Text style={styles.reviewCount}>(120)</Text>
                    </View>
                    <View style={styles.distanceContainer}>
                      <Ionicons
                        name="location"
                        size={14}
                        color={Theme.colors.textSecondary}
                      />
                      <Text style={styles.distanceText}>2.5 km</Text>
                    </View>
                  </View>

                  <View style={styles.addressRow}>
                    <Ionicons
                      name="location-outline"
                      size={16}
                      color={Theme.colors.textSecondary}
                    />
                    <Text style={styles.addressText} numberOfLines={1}>
                      {clinic.address || "Chưa có địa chỉ"}
                    </Text>
                  </View>

                  {/* Services - Mock data until backend provides actual services */}
                  <View style={styles.servicesRow}>
                    <Badge variant="primary" size="sm">
                      Khám tổng quát
                    </Badge>
                    <Badge variant="info" size="sm">
                      Phẫu thuật
                    </Badge>
                    <Badge variant="default" size="sm">
                      +3
                    </Badge>
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          ))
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#fff",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    backgroundColor: "#fff",
    borderRadius: Theme.radius.lg,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
    ...Theme.shadows.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Theme.colors.text,
  },
  filtersContainer: {
    backgroundColor: Theme.colors.background,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  filtersContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: Theme.colors.textSecondary,
  },
  filterTextActive: {
    color: "#fff",
  },
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  scrollContent: {
    padding: 16,
  },
  resultsCount: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    marginBottom: 12,
  },
  emptyContainer: {
    alignItems: "center" as const,
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Theme.colors.surface,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: Theme.colors.text,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    textAlign: "center" as const,
  },
  clinicCard: {
    marginBottom: 16,
    borderRadius: Theme.radius.lg,
    overflow: "hidden" as const,
  },
  clinicImage: {
    height: 140,
    position: "relative" as const,
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  badge24h: {
    position: "absolute" as const,
    top: 12,
    right: 12,
  },
  clinicInfo: {
    padding: 16,
  },
  clinicName: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: Theme.colors.text,
    marginBottom: 8,
  },
  clinicMeta: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 16,
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: Theme.colors.text,
  },
  reviewCount: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
  },
  distanceContainer: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 4,
  },
  distanceText: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
  },
  addressRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 6,
    marginBottom: 12,
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    color: Theme.colors.textSecondary,
  },
  servicesRow: {
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    gap: 8,
  },
} as const;
