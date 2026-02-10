import { Ionicons } from "@/components/Ionicons";
import { router, Stack } from "expo-router";
import React from "react";
import {
    FlatList,
    RefreshControl,
    Text,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Theme } from "@/constants/Theme";
import {
    useClearAllNotifications,
    useMarkAllNotificationsAsRead,
    useMarkNotificationAsRead,
    useNotifications,
} from "@/lib/hooks/useNotifications";

// Mock notification data - Remove this when API is ready
const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "appointment" as NotificationType,
    title: "Nhắc lịch hẹn",
    message:
      "Bạn có lịch hẹn khám cho Miu vào ngày mai lúc 9:00 sáng tại Phòng khám Thú Y ABC.",
    time: "1 giờ trước",
    read: false,
    data: { appointmentId: "1" },
  },
  {
    id: "2",
    type: "vaccination" as NotificationType,
    title: "Nhắc tiêm phòng",
    message:
      "Đã đến lịch tiêm phòng dại cho Lucky. Vui lòng đặt lịch tiêm ngay.",
    time: "3 giờ trước",
    read: false,
    data: { petId: "2" },
  },
  {
    id: "3",
    type: "result" as NotificationType,
    title: "Kết quả xét nghiệm",
    message:
      "Kết quả xét nghiệm máu của Miu đã sẵn sàng. Nhấn để xem chi tiết.",
    time: "Hôm qua",
    read: true,
    data: { recordId: "1" },
  },
  {
    id: "4",
    type: "promotion" as NotificationType,
    title: "Ưu đãi đặc biệt",
    message:
      "Giảm 20% dịch vụ tắm spa cho thú cưng. Áp dụng đến hết tháng này!",
    time: "2 ngày trước",
    read: true,
    data: null,
  },
  {
    id: "5",
    type: "appointment" as NotificationType,
    title: "Xác nhận lịch hẹn",
    message:
      "Lịch hẹn khám cho Lucky vào ngày 15/02 lúc 14:00 đã được xác nhận.",
    time: "3 ngày trước",
    read: true,
    data: { appointmentId: "2" },
  },
  {
    id: "6",
    type: "system" as NotificationType,
    title: "Cập nhật ứng dụng",
    message:
      "Phiên bản mới đã sẵn sàng với nhiều tính năng hấp dẫn. Cập nhật ngay!",
    time: "1 tuần trước",
    read: true,
    data: null,
  },
];

type NotificationType =
  | "appointment"
  | "vaccination"
  | "result"
  | "promotion"
  | "system";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  read: boolean;
  data: any;
}

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case "appointment":
      return { name: "calendar", color: Theme.colors.primary };
    case "vaccination":
      return { name: "medical", color: Theme.colors.warning };
    case "result":
      return { name: "document-text", color: Theme.colors.success };
    case "promotion":
      return { name: "gift", color: Theme.colors.secondary };
    case "system":
      return { name: "settings", color: Theme.colors.textSecondary };
    default:
      return { name: "notifications", color: Theme.colors.primary };
  }
}

function NotificationItem({
  notification,
  onPress,
}: {
  notification: Notification;
  onPress: () => void;
}) {
  const icon = getNotificationIcon(notification.type);

  return (
    <TouchableOpacity
      style={[styles.notificationItem, !notification.read && styles.unreadItem]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View
        style={[styles.iconContainer, { backgroundColor: `${icon.color}15` }]}
      >
        <Ionicons name={icon.name as any} size={22} color={icon.color} />
      </View>
      <View style={styles.notificationContent}>
        <View style={styles.notificationHeader}>
          <Text
            style={[
              styles.notificationTitle,
              !notification.read && styles.unreadText,
            ]}
          >
            {notification.title}
          </Text>
          {!notification.read && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.notificationMessage} numberOfLines={2}>
          {notification.message}
        </Text>
        <Text style={styles.notificationTime}>{notification.time}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const { data: notificationsData, isLoading, refetch } = useNotifications();
  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();
  const clearAll = useClearAllNotifications();
  const [refreshing, setRefreshing] = React.useState(false);

  // Use real data or fallback to mock for development
  const notifications = (notificationsData ||
    mockNotifications) as Notification[];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleNotificationPress = (notification: Notification) => {
    // Mark as read via API
    if (!notification.read) {
      markAsRead.mutate(notification.id);
    }

    // Navigate based on type
    switch (notification.type) {
      case "appointment":
        if (notification.data?.appointmentId) {
          router.push(`/appointments/${notification.data.appointmentId}`);
        }
        break;
      case "vaccination":
      case "result":
        if (notification.data?.petId) {
          router.push(`/pets/${notification.data.petId}`);
        } else if (notification.data?.recordId) {
          router.push(`/records/${notification.data.recordId}`);
        }
        break;
      default:
        break;
    }
  };

  const handleMarkAllRead = () => {
    markAllAsRead.mutate();
  };

  const handleClearAll = () => {
    clearAll.mutate();
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons
          name="notifications-off-outline"
          size={64}
          color={Theme.colors.textTertiary}
        />
      </View>
      <Text style={styles.emptyTitle}>Không có thông báo</Text>
      <Text style={styles.emptySubtitle}>
        Các thông báo về lịch hẹn, tiêm phòng và cập nhật sẽ hiển thị ở đây
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "Thông báo",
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
          headerRight: () =>
            notifications.length > 0 ? (
              <TouchableOpacity
                onPress={handleMarkAllRead}
                style={styles.headerButton}
              >
                <Ionicons
                  name="checkmark-done-outline"
                  size={24}
                  color={Theme.colors.primary}
                />
              </TouchableOpacity>
            ) : null,
        }}
      />

      {/* Unread count banner */}
      {unreadCount > 0 && (
        <View style={styles.unreadBanner}>
          <Ionicons name="mail-unread" size={18} color={Theme.colors.primary} />
          <Text style={styles.unreadBannerText}>
            Bạn có {unreadCount} thông báo chưa đọc
          </Text>
        </View>
      )}

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NotificationItem
            notification={item}
            onPress={() => handleNotificationPress(item)}
          />
        )}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 20 },
          notifications.length === 0 && styles.emptyListContent,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Theme.colors.primary]}
            tintColor={Theme.colors.primary}
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      {/* Clear all button */}
      {notifications.length > 0 && (
        <View
          style={[styles.clearContainer, { paddingBottom: insets.bottom + 16 }]}
        >
          <TouchableOpacity style={styles.clearButton} onPress={handleClearAll}>
            <Ionicons
              name="trash-outline"
              size={18}
              color={Theme.colors.error}
            />
            <Text style={styles.clearButtonText}>Xóa tất cả thông báo</Text>
          </TouchableOpacity>
        </View>
      )}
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
    marginHorizontal: -8,
  },
  unreadBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${Theme.colors.primary}10`,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  unreadBannerText: {
    fontSize: 14,
    fontWeight: "500",
    color: Theme.colors.primary,
  },
  listContent: {
    padding: 16,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: "center",
  },
  notificationItem: {
    flexDirection: "row",
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: 16,
  },
  unreadItem: {
    backgroundColor: `${Theme.colors.primary}08`,
    borderLeftWidth: 3,
    borderLeftColor: Theme.colors.primary,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: "500",
    color: Theme.colors.text,
    flex: 1,
  },
  unreadText: {
    fontWeight: "600",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Theme.colors.primary,
    marginLeft: 8,
  },
  notificationMessage: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: 6,
  },
  notificationTime: {
    fontSize: 12,
    color: Theme.colors.textTertiary,
  },
  separator: {
    height: 12,
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: Theme.colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  clearContainer: {
    padding: 16,
    backgroundColor: Theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.border,
  },
  clearButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: Theme.colors.error,
  },
} as const satisfies Record<string, ViewStyle | TextStyle>;
