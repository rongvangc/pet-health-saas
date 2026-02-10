import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import {
    Avatar,
    Badge,
    Button,
    Card,
    Loading
} from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { useDeletePet, usePets } from "@/lib/hooks/usePets";
import { Pet } from "@/lib/types";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
    Alert,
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

export default function PetsListScreen() {
  const { data, isLoading, refetch } = usePets();
  const deletePet = useDeletePet();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleDelete = (pet: Pet) => {
    Alert.alert("Xóa Thú Cưng", `Bạn có chắc chắn muốn xóa ${pet.name}?`, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await deletePet.mutateAsync(pet.id);
            Alert.alert("Thành công", "Đã xóa thú cưng");
          } catch (error) {
            Alert.alert("Lỗi", "Không thể xóa thú cưng");
          }
        },
      },
    ]);
  };

  if (isLoading) {
    return <Loading text="Đang tải danh sách thú cưng..." />;
  }

  const pets = Array.isArray(data) ? data : [];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        {/* Header */}
        <LinearGradient
          colors={[Theme.colors.primary, Theme.colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.headerTitle}>Thú Cưng Của Tôi</Text>
              <Text style={styles.headerSubtitle}>{pets.length} thú cưng</Text>
            </View>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push("/pets/add" as any)}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={24} color={Theme.colors.primary} />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {pets.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons
                name="paw"
                size={64}
                color={Theme.colors.textTertiary}
              />
            </View>
            <Text style={styles.emptyTitle}>Chưa có thú cưng</Text>
            <Text style={styles.emptyDescription}>
              Thêm thú cưng đầu tiên của bạn để bắt đầu quản lý sức khỏe của
              chúng
            </Text>
            <Button
              variant="primary"
              onPress={() => router.push("/pets/add" as any)}
              style={{ marginTop: Theme.spacing.xl }}
            >
              + Thêm Thú Cưng Đầu Tiên
            </Button>
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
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
            {pets.map((pet: Pet) => (
              <TouchableOpacity
                key={pet.id}
                onPress={() => router.push(`/pets/${pet.id}` as any)}
                activeOpacity={0.8}
              >
                <Card variant="elevated" style={styles.petCard}>
                  <View style={styles.petCardContent}>
                    {/* Pet Avatar */}
                    <Avatar
                      source={pet.photoUrl ? { uri: pet.photoUrl } : undefined}
                      fallback={pet.name[0]}
                      size="lg"
                    />

                    {/* Pet Info */}
                    <View style={styles.petInfo}>
                      <View style={styles.petNameRow}>
                        <Text style={styles.petName}>{pet.name}</Text>
                        <Badge
                          variant={pet.active ? "success" : "default"}
                          size="sm"
                        >
                          {pet.active ? "Hoạt động" : "Không HĐ"}
                        </Badge>
                      </View>

                      <View style={styles.petDetails}>
                        <View style={styles.petDetailItem}>
                          <Ionicons
                            name="paw-outline"
                            size={14}
                            color={Theme.colors.textSecondary}
                          />
                          <Text style={styles.petDetailText}>
                            {pet.species}
                          </Text>
                        </View>
                        {pet.breed && (
                          <View style={styles.petDetailItem}>
                            <Text style={styles.petDetailText}>
                              • {pet.breed}
                            </Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.petMeta}>
                        {pet.dateOfBirth && (
                          <View style={styles.petMetaItem}>
                            <Ionicons
                              name="calendar-outline"
                              size={12}
                              color={Theme.colors.textTertiary}
                            />
                            <Text style={styles.petMetaText}>
                              {new Date().getFullYear() -
                                new Date(pet.dateOfBirth).getFullYear()}{" "}
                              tuổi
                            </Text>
                          </View>
                        )}
                        {pet.weight && (
                          <View style={styles.petMetaItem}>
                            <Ionicons
                              name="fitness-outline"
                              size={12}
                              color={Theme.colors.textTertiary}
                            />
                            <Text style={styles.petMetaText}>
                              {pet.weight} kg
                            </Text>
                          </View>
                        )}
                      </View>

                      {pet.allergies && (
                        <View style={styles.allergyBadge}>
                          <Ionicons
                            name="warning-outline"
                            size={12}
                            color={Theme.colors.error}
                          />
                          <Text style={styles.allergyText}>
                            Dị ứng: {pet.allergies}
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* Actions */}
                    <TouchableOpacity
                      onPress={() => handleDelete(pet)}
                      style={styles.deleteButton}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color={Theme.colors.error}
                      />
                    </TouchableOpacity>
                  </View>
                </Card>
              </TouchableOpacity>
            ))}

            {/* Add Pet Card */}
            <TouchableOpacity
              onPress={() => router.push("/pets/add" as any)}
              activeOpacity={0.8}
            >
              <View style={styles.addPetCard}>
                <View style={styles.addPetIconContainer}>
                  <Ionicons name="add" size={32} color={Theme.colors.primary} />
                </View>
                <Text style={styles.addPetText}>Thêm thú cưng mới</Text>
              </View>
            </TouchableOpacity>

            <View style={{ height: Theme.spacing.xxl }} />
          </ScrollView>
        )}
      </View>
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
    paddingTop: Theme.spacing.xl,
    paddingBottom: Theme.spacing.xxl,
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
    fontSize: Theme.typography.size.base,
    color: "rgba(255,255,255,0.85)",
    marginTop: Theme.spacing.xs,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: Theme.radius.md,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    ...Theme.shadows.md,
  },
  scrollView: {
    flex: 1,
    marginTop: -Theme.spacing.lg,
  },
  scrollContent: {
    padding: Theme.spacing.base,
  },
  petCard: {
    marginBottom: Theme.spacing.md,
  },
  petCardContent: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  petInfo: {
    flex: 1,
    marginLeft: Theme.spacing.base,
  },
  petNameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Theme.spacing.xs,
  },
  petName: {
    fontSize: Theme.typography.size.lg,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    flex: 1,
  },
  petDetails: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: Theme.spacing.sm,
  },
  petDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xs,
    marginRight: Theme.spacing.sm,
  },
  petDetailText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
  },
  petMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.md,
  },
  petMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xs,
  },
  petMetaText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textTertiary,
  },
  allergyBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.errorLight,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: Theme.spacing.xs,
    borderRadius: Theme.radius.sm,
    marginTop: Theme.spacing.sm,
    alignSelf: "flex-start",
    gap: Theme.spacing.xs,
  },
  allergyText: {
    fontSize: Theme.typography.size.xs,
    color: Theme.colors.error,
    fontWeight: Theme.typography.weight.medium,
  },
  deleteButton: {
    padding: Theme.spacing.sm,
    marginLeft: Theme.spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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
  addPetCard: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: Theme.colors.border,
    borderRadius: Theme.radius.xl,
    padding: Theme.spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Theme.colors.surfaceSecondary,
  },
  addPetIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Theme.colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.md,
  },
  addPetText: {
    fontSize: Theme.typography.size.md,
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weight.semibold,
  },
} as const satisfies Record<string, ViewStyle | TextStyle>;
