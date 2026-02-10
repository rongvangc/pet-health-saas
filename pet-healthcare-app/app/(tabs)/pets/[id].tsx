import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Avatar, Badge, Button, Card, Loading } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { usePet, usePetTimeline } from "@/lib/hooks/usePets";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
    Dimensions,
    RefreshControl,
    ScrollView,
    TouchableOpacity,
    View,
    ViewStyle,
    TextStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function PetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: petData, isLoading, refetch } = usePet(id!);
  const { data: timelineData, isLoading: timelineLoading } = usePetTimeline(
    id!,
  );
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading || !petData) {
    return <Loading text="Đang tải thông tin thú cưng..." />;
  }

  const pet = Array.isArray(petData) ? petData[0] : petData;
  const timeline = Array.isArray(timelineData) ? timelineData : [];

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Theme.colors.primary]}
          />
        }
      >
        {/* Hero Header */}
        <LinearGradient
          colors={[Theme.colors.primary, Theme.colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroHeader}
        >
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          {/* Edit Button */}
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => router.push(`/pets/edit/${id}` as any)}
          >
            <Ionicons name="create-outline" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.heroContent}>
            <Avatar
              source={pet.photoUrl ? { uri: pet.photoUrl } : undefined}
              fallback={pet.name[0]}
              size="xl"
            />
            <View style={styles.heroInfo}>
              <View style={styles.heroNameRow}>
                <Text style={styles.heroName}>{pet.name}</Text>
                <Badge
                  variant={pet.active ? "success" : "default"}
                  size="sm"
                  style={styles.heroBadge}
                >
                  {pet.active ? "Hoạt động" : "Không HĐ"}
                </Badge>
              </View>
              <Text style={styles.heroSpecies}>
                {pet.species} {pet.breed && `• ${pet.breed}`}
              </Text>
              {pet.dateOfBirth && (
                <Text style={styles.heroAge}>
                  {calculateAge(pet.dateOfBirth)} tuổi
                </Text>
              )}
            </View>
          </View>
        </LinearGradient>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: Theme.colors.primary + "15" },
                ]}
              >
                <Ionicons
                  name="calendar"
                  size={20}
                  color={Theme.colors.primary}
                />
              </View>
              <Text style={styles.statValue}>
                {pet.dateOfBirth
                  ? new Date(pet.dateOfBirth).toLocaleDateString("vi-VN")
                  : "--"}
              </Text>
              <Text style={styles.statLabel}>Ngày sinh</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: Theme.colors.accent.blue + "15" },
                ]}
              >
                <Ionicons
                  name="fitness"
                  size={20}
                  color={Theme.colors.accent.blue}
                />
              </View>
              <Text style={styles.statValue}>
                {pet.weight ? `${pet.weight} kg` : "--"}
              </Text>
              <Text style={styles.statLabel}>Cân nặng</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: Theme.colors.accent.purple + "15" },
                ]}
              >
                <Ionicons
                  name={pet.gender === "male" ? "male" : "female"}
                  size={20}
                  color={Theme.colors.accent.purple}
                />
              </View>
              <Text style={styles.statValue}>
                {pet.gender === "male"
                  ? "Đực"
                  : pet.gender === "female"
                    ? "Cái"
                    : "--"}
              </Text>
              <Text style={styles.statLabel}>Giới tính</Text>
            </View>
          </View>
        </View>

        {/* Medical Alerts */}
        {(pet.allergies || pet.specialConditions) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚠️ Cảnh Báo Y Tế</Text>

            {pet.allergies && (
              <Card variant="outlined" style={styles.alertCard}>
                <View
                  style={[
                    styles.alertIcon,
                    { backgroundColor: Theme.colors.errorLight },
                  ]}
                >
                  <Ionicons
                    name="warning"
                    size={20}
                    color={Theme.colors.error}
                  />
                </View>
                <View style={styles.alertContent}>
                  <Text style={styles.alertLabel}>Dị ứng</Text>
                  <Text style={styles.alertText}>{pet.allergies}</Text>
                </View>
              </Card>
            )}

            {pet.specialConditions && (
              <Card variant="outlined" style={styles.alertCard}>
                <View
                  style={[
                    styles.alertIcon,
                    { backgroundColor: Theme.colors.infoLight },
                  ]}
                >
                  <Ionicons
                    name="information-circle"
                    size={20}
                    color={Theme.colors.info}
                  />
                </View>
                <View style={styles.alertContent}>
                  <Text style={styles.alertLabel}>Tình trạng đặc biệt</Text>
                  <Text style={styles.alertText}>{pet.specialConditions}</Text>
                </View>
              </Card>
            )}
          </View>
        )}

        {/* Details Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chi Tiết</Text>
          <Card variant="outlined" style={styles.detailsCard}>
            {pet.color && (
              <View style={styles.detailRow}>
                <View style={styles.detailLeft}>
                  <Ionicons
                    name="color-palette-outline"
                    size={18}
                    color={Theme.colors.textSecondary}
                  />
                  <Text style={styles.detailLabel}>Màu sắc</Text>
                </View>
                <Text style={styles.detailValue}>{pet.color}</Text>
              </View>
            )}

            {pet.microchipNumber && (
              <View style={styles.detailRow}>
                <View style={styles.detailLeft}>
                  <Ionicons
                    name="hardware-chip-outline"
                    size={18}
                    color={Theme.colors.textSecondary}
                  />
                  <Text style={styles.detailLabel}>Microchip</Text>
                </View>
                <Text style={styles.detailValue}>{pet.microchipNumber}</Text>
              </View>
            )}

            <View style={[styles.detailRow, styles.lastDetailRow]}>
              <View style={styles.detailLeft}>
                <Ionicons
                  name="time-outline"
                  size={18}
                  color={Theme.colors.textSecondary}
                />
                <Text style={styles.detailLabel}>Ngày tạo</Text>
              </View>
              <Text style={styles.detailValue}>
                {new Date(pet.createdAt).toLocaleDateString("vi-VN")}
              </Text>
            </View>
          </Card>
        </View>

        {/* Medical History */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Lịch Sử Y Tế</Text>
            <TouchableOpacity
              onPress={() => router.push(`/records?petId=${id}` as any)}
            >
              <Text style={styles.seeAll}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>

          {timelineLoading ? (
            <Loading text="Đang tải..." />
          ) : timeline.length === 0 ? (
            <Card variant="filled" style={styles.emptyTimelineCard}>
              <View style={styles.emptyTimelineIcon}>
                <Ionicons
                  name="document-text-outline"
                  size={40}
                  color={Theme.colors.textTertiary}
                />
              </View>
              <Text style={styles.emptyTimelineTitle}>
                Chưa có lịch sử y tế
              </Text>
              <Text style={styles.emptyTimelineText}>
                Đặt lịch khám đầu tiên cho {pet.name}
              </Text>
              <Button
                variant="primary"
                size="sm"
                onPress={() =>
                  router.push(`/appointments/book?petId=${id}` as any)
                }
                style={{ marginTop: Theme.spacing.base }}
              >
                Đặt Lịch Khám
              </Button>
            </Card>
          ) : (
            <View style={styles.timeline}>
              {timeline.slice(0, 5).map((item: any, index: number) => (
                <View key={index} style={styles.timelineItem}>
                  <View style={styles.timelineIndicator}>
                    <View style={styles.timelineDot} />
                    {index < timeline.length - 1 && (
                      <View style={styles.timelineLine} />
                    )}
                  </View>
                  <Card variant="outlined" style={styles.timelineCard}>
                    <Text style={styles.timelineTitle}>{item.type}</Text>
                    <Text style={styles.timelineDate}>
                      {new Date(item.date).toLocaleDateString("vi-VN")}
                    </Text>
                    {item.description && (
                      <Text style={styles.timelineDescription}>
                        {item.description}
                      </Text>
                    )}
                  </Card>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <Button
            variant="primary"
            onPress={() => router.push(`/appointments/book?petId=${id}` as any)}
            leftIcon={<Ionicons name="calendar" size={18} color="#fff" />}
            style={styles.actionButton}
          >
            Đặt Lịch Khám
          </Button>
          <Button
            variant="outline"
            onPress={() => router.push(`/pets/edit/${id}` as any)}
            leftIcon={
              <Ionicons
                name="create-outline"
                size={18}
                color={Theme.colors.primary}
              />
            }
            style={styles.actionButton}
          >
            Chỉnh Sửa
          </Button>
        </View>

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
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  heroHeader: {
    paddingTop: Theme.spacing.xl,
    paddingBottom: Theme.spacing.xxxl,
    paddingHorizontal: Theme.spacing.lg,
    borderBottomLeftRadius: Theme.radius.xxl,
    borderBottomRightRadius: Theme.radius.xxl,
  },
  heroContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.lg,
  },
  heroInfo: {
    flex: 1,
  },
  heroNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.xs,
  },
  backButton: {
    position: "absolute",
    top: Theme.spacing.lg,
    left: Theme.spacing.base,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  editButton: {
    position: "absolute",
    top: Theme.spacing.lg,
    right: Theme.spacing.base,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  heroName: {
    fontSize: Theme.typography.size.xxl,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
  },
  heroBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  heroSpecies: {
    fontSize: Theme.typography.size.base,
    color: "rgba(255,255,255,0.9)",
    marginBottom: Theme.spacing.xs,
  },
  heroAge: {
    fontSize: Theme.typography.size.sm,
    color: "rgba(255,255,255,0.75)",
  },
  statsContainer: {
    paddingHorizontal: Theme.spacing.base,
    marginTop: -Theme.spacing.xl,
  },
  statsCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.xl,
    padding: Theme.spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    ...Theme.shadows.lg,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.sm,
  },
  statValue: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
  },
  statLabel: {
    fontSize: Theme.typography.size.xs,
    color: Theme.colors.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 60,
    backgroundColor: Theme.colors.border,
  },
  section: {
    paddingHorizontal: Theme.spacing.base,
    marginTop: Theme.spacing.xl,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.base,
  },
  sectionTitle: {
    fontSize: Theme.typography.size.lg,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.base,
  },
  seeAll: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weight.semibold,
  },
  alertCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  alertContent: {
    flex: 1,
  },
  alertLabel: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
  },
  alertText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    lineHeight: 20,
  },
  detailsCard: {
    padding: 0,
    overflow: "hidden",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Theme.spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  lastDetailRow: {
    borderBottomWidth: 0,
  },
  detailLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
  },
  detailLabel: {
    fontSize: Theme.typography.size.base,
    color: Theme.colors.textSecondary,
  },
  detailValue: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.medium,
    color: Theme.colors.text,
  },
  emptyTimelineCard: {
    alignItems: "center",
    padding: Theme.spacing.xl,
  },
  emptyTimelineIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Theme.colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.base,
  },
  emptyTimelineTitle: {
    fontSize: Theme.typography.size.md,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
  },
  emptyTimelineText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
  },
  timeline: {
    marginTop: -Theme.spacing.sm,
  },
  timelineItem: {
    flexDirection: "row",
  },
  timelineIndicator: {
    width: 24,
    alignItems: "center",
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Theme.colors.primary,
    marginTop: Theme.spacing.base,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: Theme.colors.border,
    marginTop: Theme.spacing.xs,
  },
  timelineCard: {
    flex: 1,
    marginLeft: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  timelineTitle: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
  },
  timelineDate: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.xs,
  },
  timelineDescription: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    lineHeight: 20,
  },
  actionsContainer: {
    flexDirection: "row",
    gap: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.base,
    marginTop: Theme.spacing.xl,
  },
  actionButton: {
    flex: 1,
  },
} as const satisfies Record<string, ViewStyle | TextStyle>;
