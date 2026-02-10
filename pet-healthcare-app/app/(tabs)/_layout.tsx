import { LinearGradient } from "expo-linear-gradient";
import { Tabs, router } from "expo-router";
import { Calendar, Home, PawPrint, Plus, User } from "lucide-react-native";
import React, { useEffect } from "react";
import { Dimensions, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useClientOnlyValue } from "@/components/useClientOnlyValue";
import { Theme } from "@/constants/Theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Tab configuration - 4 main tabs
const TABS = [
  { name: "index", title: "Trang chủ", Icon: Home },
  { name: "pets", title: "Thú cưng", Icon: PawPrint },
  { name: "appointments", title: "Lịch hẹn", Icon: Calendar },
  { name: "two", title: "Tôi", Icon: User },
];

const NUM_TABS = 4;

// Animated Tab Item
function TabItem({
  tab,
  isFocused,
  onPress,
  index,
}: {
  tab: (typeof TABS)[0];
  isFocused: boolean;
  onPress: () => void;
  index: number;
}) {
  const scale = useSharedValue(1);
  const iconTranslateY = useSharedValue(0);

  useEffect(() => {
    if (isFocused) {
      scale.value = withSpring(1.1, { damping: 15, stiffness: 150 });
      iconTranslateY.value = withSpring(-2, { damping: 15, stiffness: 150 });
    } else {
      scale.value = withSpring(1, { damping: 15, stiffness: 150 });
      iconTranslateY.value = withSpring(0, { damping: 15, stiffness: 150 });
    }
  }, [isFocused]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: iconTranslateY.value }],
  }));

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.tabItem}
      activeOpacity={0.7}
    >
      <Animated.View style={[styles.tabIconBox, animatedIconStyle]}>
        <tab.Icon
          size={24}
          color={isFocused ? Theme.colors.primary : Theme.colors.textTertiary}
        />
      </Animated.View>
      <Text
        style={[styles.tabTitle, isFocused && styles.tabTitleActive]}
        numberOfLines={1}
      >
        {tab.title}
      </Text>
    </TouchableOpacity>
  );
}

// Floating Action Button
function FloatingActionButton() {
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);

  const handlePress = () => {
    scale.value = withSpring(0.9, { damping: 10 });
    rotation.value = withTiming(rotation.value + 180, { duration: 300 });
    setTimeout(() => {
      scale.value = withSpring(1, { damping: 10 });
    }, 100);
    router.push("/appointments/book");
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotation.value}deg` }],
  }));

  return (
    <TouchableOpacity
      style={styles.fabContainer}
      onPress={handlePress}
      activeOpacity={0.9}
    >
      <View style={styles.fabWrapper}>
        <Animated.View style={animatedStyle}>
          <LinearGradient
            colors={["#FF6B6B", "#FF8E53"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fab}
          >
            <Plus size={28} color="#fff" />
          </LinearGradient>
        </Animated.View>
      </View>
    </TouchableOpacity>
  );
}

// Custom Tab Bar
function CustomTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  const indicatorPosition = useSharedValue(0);

  // Calculate tab width based on screen width
  const tabWidth = (SCREEN_WIDTH - 32) / NUM_TABS;

  // Find actual focused index among visible tabs
  const visibleRoutes = state.routes.filter((route: any) => {
    const { options } = descriptors[route.key];
    return options.href !== null;
  });

  const focusedVisibleIndex = visibleRoutes.findIndex(
    (route: any) => route.key === state.routes[state.index]?.key,
  );

  useEffect(() => {
    if (focusedVisibleIndex >= 0) {
      indicatorPosition.value = withSpring(focusedVisibleIndex * tabWidth, {
        damping: 20,
        stiffness: 200,
      });
    }
  }, [focusedVisibleIndex, tabWidth]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorPosition.value }],
    width: tabWidth,
  }));

  return (
    <View
      style={[
        styles.tabBarWrapper,
        { paddingBottom: insets.bottom > 0 ? insets.bottom : 8 },
      ]}
    >
      {/* FAB */}
      <FloatingActionButton />

      {/* Tab Bar */}
      <View style={styles.tabBarContainer}>
        {/* Animated Indicator */}
        <Animated.View style={[styles.indicator, indicatorStyle]}>
          <LinearGradient
            colors={[`${Theme.colors.primary}20`, `${Theme.colors.primary}10`]}
            style={styles.indicatorGradient}
          />
        </Animated.View>

        {/* Tab Items */}
        {visibleRoutes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const isFocused =
            state.index ===
            state.routes.findIndex((r: any) => r.key === route.key);

          const tab = TABS.find((t) => t.name === route.name) || TABS[0];

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TabItem
              key={route.key}
              tab={tab}
              isFocused={isFocused}
              onPress={onPress}
              index={index}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        tabBarActiveTintColor: Theme.colors.primary,
        tabBarInactiveTintColor: Theme.colors.textTertiary,
        headerShown: useClientOnlyValue(false, true),
        headerStyle: {
          backgroundColor: Theme.colors.surface,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 0,
        },
        headerTitleStyle: {
          fontWeight: Theme.typography.weight.semibold,
          fontSize: Theme.typography.size.lg,
          color: Theme.colors.text,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Trang Chủ",
          headerShown: false,
          tabBarIcon: ({ color }) => <Home color={color} />,
        }}
      />
      <Tabs.Screen
        name="pets"
        options={{
          title: "Thú Cưng",
          headerShown: false,
          tabBarIcon: ({ color }) => <PawPrint color={color} />,
        }}
      />
      <Tabs.Screen
        name="appointments"
        options={{
          title: "Lịch hẹn",
          headerShown: false,
          tabBarIcon: ({ color }) => <Calendar color={color} />,
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: "Tôi",
          headerShown: false,
          tabBarIcon: ({ color }) => <User color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = {
  tabBarWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: Theme.colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 16,
  },
  tabBarContainer: {
    flexDirection: "row",
    width: "100%",
    height: 64,
    backgroundColor: Theme.colors.surface,
    position: "relative",
  },
  indicator: {
    position: "absolute",
    top: 0,
    left: 0,
    height: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 4,
  },
  indicatorGradient: {
    position: "absolute",
    top: 4,
    left: 8,
    right: 8,
    height: 44,
    borderRadius: 16,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  tabIconBox: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  tabTitle: {
    fontSize: 11,
    fontWeight: "500",
    color: Theme.colors.textTertiary,
  },
  tabTitleActive: {
    color: Theme.colors.primary,
    fontWeight: "600",
  },
  fabContainer: {
    position: "absolute",
    top: -32,
    alignSelf: "center",
    zIndex: 100,
  },
  fabWrapper: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 12,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
} as const;
