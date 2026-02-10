import { Text } from "@/components/Themed";
import { Avatar, Card, Loading } from "@/components/ui";
import { AppointmentStatus } from "@/constants/Enums";
import { Theme } from "@/constants/Theme";
import { useAppointments } from "@/lib/hooks/useAppointments";
import { useAuth } from "@/lib/hooks/useAuth";
import { usePets } from "@/lib/hooks/usePets";
import { Appointment, Pet } from "@/lib/types";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  Bell,
  Calendar,
  ChevronRight,
  CircleQuestionMark,
  Clock,
  FileText,
  FolderOpen,
  Hospital,
  Info,
  Lightbulb,
  Menu,
  PawPrint,
  Plus,
  PlusCircle,
  Search,
  Settings,
  Stethoscope,
  TriangleAlert,
  User,
  X,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Dimensions,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const DRAWER_WIDTH = width * 0.72;

// Menu items for hamburger drawer
const MENU_ITEMS = [
  {
    id: "clinics",
    Icon: Hospital,
    label: "Phòng khám",
    route: "/clinics",
    color: Theme.colors.primary,
  },
  {
    id: "records",
    Icon: FolderOpen,
    label: "Hồ sơ sức khỏe",
    route: "/records",
    color: Theme.colors.accent.purple,
  },
  {
    id: "search",
    Icon: Search,
    label: "Tìm kiếm",
    route: "/search",
    color: Theme.colors.accent.blue,
  },
  {
    id: "emergency",
    Icon: TriangleAlert,
    label: "Cấp cứu",
    route: "/emergency",
    color: Theme.colors.error,
  },
  {
    id: "notifications",
    Icon: Bell,
    label: "Thông báo",
    route: "/notifications",
    color: Theme.colors.secondary,
  },
  {
    id: "settings",
    Icon: Settings,
    label: "Cài đặt",
    route: "/settings",
    color: Theme.colors.accent.green,
  },
];

// Drawer Menu Component
interface DrawerMenuProps {
  visible: boolean;
  onClose: () => void;
  user: any;
}

function DrawerMenu({ visible, onClose, user }: DrawerMenuProps) {
  const translateX = useSharedValue(-DRAWER_WIDTH);
  const backdropOpacity = useSharedValue(0);

  React.useEffect(() => {
    if (visible) {
      translateX.value = withTiming(0, { duration: 250 });
      backdropOpacity.value = withTiming(0.5, { duration: 250 });
    } else {
      translateX.value = withTiming(-DRAWER_WIDTH, { duration: 200 });
      backdropOpacity.value = withTiming(0, { duration: 150 });
    }
  }, [visible]);

  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const handleNavigate = (route: string) => {
    onClose();
    setTimeout(() => {
      router.push(route as any);
    }, 300);
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={drawerStyles.container}>
        {/* Backdrop */}
        <Animated.View style={[drawerStyles.backdrop, backdropStyle]}>
          <Pressable className="absolute inset-0" onPress={onClose} />
        </Animated.View>

        {/* Drawer */}
        <Animated.View style={[drawerStyles.drawer, drawerStyle]}>
          <SafeAreaView style={drawerStyles.safeArea} edges={["top"]}>
            {/* Header */}
            <View style={drawerStyles.header}>
              <View />
              <TouchableOpacity
                style={drawerStyles.closeButton}
                onPress={onClose}
              >
                <X size={24} color={Theme.colors.text} />
              </TouchableOpacity>
            </View>

            {/* User Info */}
            <View style={drawerStyles.userSection}>
              {user?.avatar ? (
                <Avatar source={{ uri: user.avatar }} size="lg" />
              ) : (
                <View style={drawerStyles.defaultAvatar}>
                  <User size={32} color="#fff" />
                </View>
              )}
              <Text style={drawerStyles.userName}>
                {user?.firstName} {user?.lastName || ""}
              </Text>
              <Text style={drawerStyles.userEmail}>{user?.email}</Text>
            </View>

            {/* Menu Items */}
            <ScrollView
              style={drawerStyles.menuList}
              showsVerticalScrollIndicator={false}
            >
              {MENU_ITEMS.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  style={drawerStyles.menuItem}
                  onPress={() => handleNavigate(item.route)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      drawerStyles.menuIcon,
                      { backgroundColor: item.color + "15" },
                    ]}
                  >
                    <item.Icon size={22} color={item.color} />
                  </View>
                  <Text style={drawerStyles.menuLabel}>{item.label}</Text>
                  <ChevronRight size={18} color={Theme.colors.textTertiary} />
                </TouchableOpacity>
              ))}

              {/* Divider */}
              <View style={drawerStyles.divider} />

              {/* Help & Support */}
              <TouchableOpacity
                style={drawerStyles.menuItem}
                onPress={() => handleNavigate("/help")}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    drawerStyles.menuIcon,
                    { backgroundColor: Theme.colors.textTertiary + "15" },
                  ]}
                >
                  <CircleQuestionMark
                    size={22}
                    color={Theme.colors.textTertiary}
                  />
                </View>
                <Text style={drawerStyles.menuLabel}>Trợ giúp & Hỗ trợ</Text>
                <ChevronRight size={18} color={Theme.colors.textTertiary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={drawerStyles.menuItem}
                onPress={() => handleNavigate("/about")}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    drawerStyles.menuIcon,
                    { backgroundColor: Theme.colors.textTertiary + "15" },
                  ]}
                >
                  <Info size={22} color={Theme.colors.textTertiary} />
                </View>
                <Text style={drawerStyles.menuLabel}>Về ứng dụng</Text>
                <ChevronRight size={18} color={Theme.colors.textTertiary} />
              </TouchableOpacity>
            </ScrollView>

            {/* Footer */}
            <View style={drawerStyles.footer}>
              <Text style={drawerStyles.version}>Phiên bản 1.0.0</Text>
            </View>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const drawerStyles = {
  container: {
    flex: 1,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#000",
  },
  drawer: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: Theme.colors.background,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    minHeight: 56,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  userSection: {
    alignItems: "center",
    paddingVertical: Theme.spacing.lg,
    paddingHorizontal: Theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  defaultAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  userName: {
    fontSize: Theme.typography.size.lg,
    fontWeight: Theme.typography.weight.bold,
    color: Theme.colors.text,
    marginTop: Theme.spacing.md,
  },
  userEmail: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
  menuList: {
    flex: 1,
    paddingTop: Theme.spacing.base,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Theme.spacing.base,
    paddingHorizontal: Theme.spacing.lg,
    gap: Theme.spacing.base,
  },
  menuIcon: {
    width: 42,
    height: 42,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    flex: 1,
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.medium,
    color: Theme.colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.border,
    marginVertical: Theme.spacing.base,
    marginHorizontal: Theme.spacing.lg,
  },
  footer: {
    paddingVertical: Theme.spacing.base,
    paddingHorizontal: Theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.border,
  },
  version: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textTertiary,
    textAlign: "center",
  },
} as const;

export default function HomeScreen() {
  const { user } = useAuth();
  const {
    data: petsData,
    isLoading: petsLoading,
    refetch: refetchPets,
  } = usePets();
  const {
    data: appointmentsData,
    isLoading: appointmentsLoading,
    refetch: refetchAppointments,
  } = useAppointments();

  const [refreshing, setRefreshing] = React.useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchPets(), refetchAppointments()]);
    setRefreshing(false);
  };

  const pets = Array.isArray(petsData) ? petsData : [];
  const appointments = Array.isArray(appointmentsData)
    ? appointmentsData
    : Array.isArray(appointmentsData)
      ? appointmentsData
      : [];

  // Filter upcoming appointments
  const upcomingAppointments = appointments
    .filter(
      (apt: Appointment) =>
        apt.status === AppointmentStatus.PENDING ||
        apt.status === AppointmentStatus.CONFIRMED,
    )
    .slice(0, 3);

  const firstName = user?.firstName || user?.email?.split("@")[0] || "bạn";

  if (petsLoading || appointmentsLoading) {
    return <Loading text="Đang tải..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Drawer Menu */}
      <DrawerMenu
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        user={user}
      />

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
        {/* Header with Gradient */}
        <LinearGradient
          colors={[Theme.colors.primary, Theme.colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            {/* Hamburger Menu Button */}
            <TouchableOpacity
              style={styles.hamburgerButton}
              onPress={() => setDrawerVisible(true)}
            >
              <Menu size={26} color="#fff" />
            </TouchableOpacity>

            <View style={styles.headerText}>
              <Text style={styles.greeting}>Xin chào, {firstName}! 👋</Text>
              <Text style={styles.subtitle}>
                Chăm sóc thú cưng của bạn hôm nay
              </Text>
            </View>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => router.push("/notifications")}
            >
              <Bell size={24} color="#fff" />
              {/* Notification badge */}
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>3</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Stats Summary */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{pets.length}</Text>
              <Text style={styles.statLabel}>Thú cưng</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {upcomingAppointments.length}
              </Text>
              <Text style={styles.statLabel}>Lịch hẹn</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Nhắc nhở</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => router.push("/pets/add" as any)}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.quickActionIcon,
                { backgroundColor: Theme.colors.primary + "15" },
              ]}
            >
              <PlusCircle size={28} color={Theme.colors.primary} />
            </View>
            <Text style={styles.quickActionText}>Thêm thú cưng</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => router.push("/appointments/book" as any)}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.quickActionIcon,
                { backgroundColor: Theme.colors.accent.blue + "15" },
              ]}
            >
              <Calendar size={28} color={Theme.colors.accent.blue} />
            </View>
            <Text style={styles.quickActionText}>Đặt lịch khám</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => router.push("/vaccinations" as any)}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.quickActionIcon,
                { backgroundColor: Theme.colors.accent.green + "15" },
              ]}
            >
              <Stethoscope size={28} color={Theme.colors.accent.green} />
            </View>
            <Text style={styles.quickActionText}>Tiêm phòng</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => router.push("/records" as any)}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.quickActionIcon,
                { backgroundColor: Theme.colors.accent.purple + "15" },
              ]}
            >
              <FileText size={28} color={Theme.colors.accent.purple} />
            </View>
            <Text style={styles.quickActionText}>Hồ sơ y tế</Text>
          </TouchableOpacity>
        </View>

        {/* My Pets Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Thú Cưng Của Tôi</Text>
            <TouchableOpacity onPress={() => router.push("/pets" as any)}>
              <Text style={styles.seeAll}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>

          {pets.length === 0 ? (
            <Card variant="outlined" style={styles.emptyCard}>
              <View style={styles.emptyContent}>
                <View style={styles.emptyIconContainer}>
                  <PawPrint size={40} color={Theme.colors.textTertiary} />
                </View>
                <Text style={styles.emptyTitle}>Chưa có thú cưng</Text>
                <Text style={styles.emptyDescription}>
                  Thêm thú cưng đầu tiên của bạn
                </Text>
                <TouchableOpacity
                  onPress={() => router.push("/pets/add" as any)}
                  style={{
                    marginTop: Theme.spacing.md,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    paddingHorizontal: 24,
                    paddingVertical: 14,
                    backgroundColor: Theme.colors.primary + "15",
                    borderRadius: Theme.radius.lg,
                    borderWidth: 2,
                    borderColor: Theme.colors.primary + "30",
                  }}
                  activeOpacity={0.7}
                >
                  <PlusCircle size={20} color={Theme.colors.primary} />
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: "600",
                      color: Theme.colors.primary,
                    }}
                  >
                    Thêm Thú Cưng
                  </Text>
                </TouchableOpacity>
              </View>
            </Card>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.petsScroll}
            >
              {pets.slice(0, 5).map((pet: Pet) => (
                <TouchableOpacity
                  key={pet.id}
                  onPress={() => router.push(`/pets/${pet.id}` as any)}
                  activeOpacity={0.8}
                >
                  <Card variant="elevated" style={styles.petCard}>
                    <Avatar
                      source={pet.photoUrl ? { uri: pet.photoUrl } : undefined}
                      fallback={pet.name[0]}
                      size="lg"
                    />
                    <Text style={styles.petName} numberOfLines={1}>
                      {pet.name}
                    </Text>
                    <Text style={styles.petBreed} numberOfLines={1}>
                      {pet.breed || pet.species}
                    </Text>
                  </Card>
                </TouchableOpacity>
              ))}

              {/* Add Pet Card */}
              <TouchableOpacity
                onPress={() => router.push("/pets/add" as any)}
                activeOpacity={0.8}
              >
                <View style={styles.addPetCard}>
                  <View style={styles.addPetIcon}>
                    <Plus size={32} color={Theme.colors.primary} />
                  </View>
                  <Text style={styles.addPetText}>Thêm mới</Text>
                </View>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>

        {/* Upcoming Appointments */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Lịch Hẹn Sắp Tới</Text>
            <TouchableOpacity
              onPress={() => router.push("/appointments" as any)}
            >
              <Text style={styles.seeAll}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>

          {upcomingAppointments.length === 0 ? (
            <Card variant="outlined" style={styles.emptyAppointment}>
              <View style={styles.emptyAppointmentContent}>
                <Calendar size={32} color={Theme.colors.textTertiary} />
                <View style={styles.emptyAppointmentText}>
                  <Text style={styles.emptyTitle}>
                    Không có lịch hẹn sắp tới
                  </Text>
                  <TouchableOpacity
                    onPress={() => router.push("/appointments/book" as any)}
                  >
                    <Text style={styles.bookNowLink}>Đặt lịch khám ngay →</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ) : (
            upcomingAppointments.map((apt: Appointment) => (
              <TouchableOpacity
                key={apt.id}
                onPress={() => router.push(`/appointments/${apt.id}` as any)}
                activeOpacity={0.8}
              >
                <Card variant="elevated" style={styles.appointmentCard}>
                  <View style={styles.appointmentContent}>
                    <View style={styles.appointmentLeft}>
                      <Avatar
                        source={
                          apt.pet?.photoUrl
                            ? { uri: apt.pet.photoUrl }
                            : undefined
                        }
                        fallback={apt.pet?.name[0] || "P"}
                        size="md"
                      />
                      <View style={styles.appointmentInfo}>
                        <Text style={styles.appointmentPet}>
                          {apt.pet?.name}
                        </Text>
                        <Text style={styles.appointmentType}>
                          {apt.appointmentType}
                        </Text>
                        <View style={styles.appointmentDateRow}>
                          <Clock size={14} color={Theme.colors.textSecondary} />
                          <Text style={styles.appointmentDate}>
                            {new Date(apt.scheduledAt).toLocaleDateString(
                              "vi-VN",
                              {
                                weekday: "short",
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <View style={styles.appointmentStatusContainer}>
                      <View
                        style={[
                          styles.statusDot,
                          {
                            backgroundColor:
                              apt.status === AppointmentStatus.CONFIRMED
                                ? Theme.colors.success
                                : Theme.colors.warning,
                          },
                        ]}
                      />
                      <Text style={styles.appointmentStatus}>{apt.status}</Text>
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Health Tips Card */}
        <View style={styles.section}>
          <Card variant="filled" style={styles.tipsCard}>
            <View style={styles.tipsContent}>
              <View style={styles.tipsIcon}>
                <Lightbulb size={24} color={Theme.colors.secondary} />
              </View>
              <View style={styles.tipsText}>
                <Text style={styles.tipsTitle}>Mẹo chăm sóc</Text>
                <Text style={styles.tipsDescription}>
                  Đừng quên kiểm tra lịch tiêm phòng định kỳ cho thú cưng của
                  bạn nhé!
                </Text>
              </View>
            </View>
          </Card>
        </View>

        <View style={{ height: 100 }} />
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
  headerGradient: {
    paddingTop: Theme.spacing.xl,
    paddingBottom: Theme.spacing.xxl,
    paddingHorizontal: Theme.spacing.lg,
    borderBottomLeftRadius: Theme.radius.xxl,
    borderBottomRightRadius: Theme.radius.xxl,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  hamburgerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Theme.spacing.md,
  },
  headerText: {
    flex: 1,
  },
  greeting: {
    fontSize: Theme.typography.size.xxl,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
    marginBottom: Theme.spacing.xs,
  },
  subtitle: {
    fontSize: Theme.typography.size.base,
    color: "rgba(255,255,255,0.85)",
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Theme.colors.error,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Theme.colors.primary,
  },
  notificationBadgeText: {
    fontSize: 10,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: Theme.radius.lg,
    marginTop: Theme.spacing.xl,
    paddingVertical: Theme.spacing.base,
    paddingHorizontal: Theme.spacing.lg,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  statNumber: {
    fontSize: Theme.typography.size.xxl,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
  },
  statLabel: {
    fontSize: Theme.typography.size.sm,
    color: "rgba(255,255,255,0.85)",
    marginTop: Theme.spacing.xs,
  },
  quickActionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: Theme.spacing.base,
    marginTop: -Theme.spacing.xl,
    gap: Theme.spacing.md,
  },
  quickActionCard: {
    width: (width - Theme.spacing.base * 2 - Theme.spacing.md * 3) / 4,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.md,
    alignItems: "center",
    ...Theme.shadows.md,
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.sm,
  },
  quickActionText: {
    fontSize: Theme.typography.size.xs,
    color: Theme.colors.text,
    textAlign: "center",
    fontWeight: Theme.typography.weight.medium,
  },
  section: {
    marginTop: Theme.spacing.xl,
    paddingHorizontal: Theme.spacing.base,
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
  },
  seeAll: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weight.semibold,
  },
  emptyCard: {
    padding: Theme.spacing.xl,
  },
  emptyContent: {
    alignItems: "center",
  },
  emptyIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Theme.colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.base,
  },
  emptyTitle: {
    fontSize: Theme.typography.size.md,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
  },
  emptyDescription: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
  },
  petsScroll: {
    marginLeft: -Theme.spacing.base,
    paddingLeft: Theme.spacing.base,
  },
  petCard: {
    alignItems: "center",
    width: 110,
    marginRight: Theme.spacing.md,
    paddingVertical: Theme.spacing.base,
  },
  petName: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginTop: Theme.spacing.sm,
    maxWidth: 90,
  },
  petBreed: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
    maxWidth: 90,
  },
  addPetCard: {
    width: 110,
    height: 140,
    backgroundColor: Theme.colors.surfaceSecondary,
    borderRadius: Theme.radius.xl,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: Theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Theme.spacing.base,
  },
  addPetIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Theme.colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.sm,
  },
  addPetText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weight.medium,
  },
  emptyAppointment: {
    paddingVertical: Theme.spacing.lg,
  },
  emptyAppointmentContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.base,
  },
  emptyAppointmentText: {
    flex: 1,
  },
  bookNowLink: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.primary,
    fontWeight: Theme.typography.weight.semibold,
    marginTop: Theme.spacing.xs,
  },
  appointmentCard: {
    marginBottom: Theme.spacing.md,
  },
  appointmentContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  appointmentLeft: {
    flexDirection: "row",
    flex: 1,
    gap: Theme.spacing.md,
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentPet: {
    fontSize: Theme.typography.size.md,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
  },
  appointmentType: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
  appointmentDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xs,
    marginTop: Theme.spacing.sm,
  },
  appointmentDate: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
  },
  appointmentStatusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  appointmentStatus: {
    fontSize: Theme.typography.size.xs,
    color: Theme.colors.textSecondary,
    fontWeight: Theme.typography.weight.medium,
    textTransform: "capitalize",
  },
  tipsCard: {
    backgroundColor: Theme.colors.secondary + "10",
  },
  tipsContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.base,
  },
  tipsIcon: {
    width: 48,
    height: 48,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.secondary + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  tipsText: {
    flex: 1,
  },
  tipsTitle: {
    fontSize: Theme.typography.size.base,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
  },
  tipsDescription: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    lineHeight: 20,
  },
} as const;
