import { Ionicons } from "@/components/Ionicons";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
// import * as ImagePicker from 'expo-image-picker'; // Install with: npx expo install expo-image-picker

import { Input } from "@/components/ui";
import { Theme } from "@/constants/Theme";
import { authAPI } from "@/lib/api";
import { useAuth } from "@/lib/hooks/useAuth";

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  // Form state - initialized from current user data
  const [avatar, setAvatar] = useState<string | null>(user?.imageUrl || null);
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  const handlePickImage = async () => {
    // TODO: Install expo-image-picker and uncomment
    Alert.alert(
      "Thông báo",
      "Tính năng chọn ảnh đang phát triển. Chạy: npx expo install expo-image-picker",
    );
    /*
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permissionResult.granted) {
      Alert.alert('Quyền truy cập', 'Vui lòng cấp quyền truy cập thư viện ảnh');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatar(result.assets[0].uri);
    }
    */
  };

  const handleTakePhoto = async () => {
    // TODO: Install expo-image-picker and uncomment
    Alert.alert(
      "Thông báo",
      "Tính năng chụp ảnh đang phát triển. Chạy: npx expo install expo-image-picker",
    );
    /*
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    
    if (!permissionResult.granted) {
      Alert.alert('Quyền truy cập', 'Vui lòng cấp quyền truy cập camera');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatar(result.assets[0].uri);
    }
    */
  };

  const showImageOptions = () => {
    Alert.alert("Chọn ảnh đại diện", "Bạn muốn thay đổi ảnh như thế nào?", [
      { text: "Hủy", style: "cancel" },
      { text: "Chụp ảnh", onPress: handleTakePhoto },
      { text: "Chọn từ thư viện", onPress: handlePickImage },
    ]);
  };

  const handleSave = async () => {
    // Validate
    if (!firstName.trim() && !lastName.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập họ tên");
      return;
    }

    if (!phone.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập số điện thoại");
      return;
    }

    setIsLoading(true);

    try {
      const updateData = {
        firstName,
        lastName,
        email,
        phone,
      };

      const response = await authAPI.updateProfile(updateData);

      Alert.alert("Thành công", "Đã cập nhật thông tin cá nhân", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể cập nhật thông tin. Vui lòng thử lại.");
      console.error("Update profile error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "Chỉnh sửa hồ sơ",
          headerStyle: { backgroundColor: Theme.colors.surface },
          headerShadowVisible: false,
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.headerButton}
            >
              <Ionicons name="close" size={24} color={Theme.colors.text} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={handleSave}
              style={styles.headerButton}
              disabled={isLoading}
            >
              <Text
                style={[
                  styles.saveButton,
                  isLoading && styles.saveButtonDisabled,
                ]}
              >
                {isLoading ? "Đang lưu..." : "Lưu"}
              </Text>
            </TouchableOpacity>
          ),
        }}
      />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + 20 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <TouchableOpacity
              style={styles.avatarContainer}
              onPress={showImageOptions}
            >
              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>NA</Text>
                </View>
              )}
              <View style={styles.editBadge}>
                <Ionicons name="camera" size={16} color="#fff" />
              </View>
            </TouchableOpacity>
            <Text style={styles.avatarHint}>Nhấn để thay đổi ảnh đại diện</Text>
          </View>

          {/* Personal Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Họ *</Text>
              <Input
                value={firstName}
                onChangeText={setFirstName}
                placeholder="Nhập họ"
                leftIcon={
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Tên *</Text>
              <Input
                value={lastName}
                onChangeText={setLastName}
                placeholder="Nhập tên"
                leftIcon={
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <Input
                value={email}
                onChangeText={setEmail}
                placeholder="Nhập email"
                keyboardType="email-address"
                autoCapitalize="none"
                editable={false}
                leftIcon={
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Số điện thoại *</Text>
              <Input
                value={phone}
                onChangeText={setPhone}
                placeholder="Nhập số điện thoại"
                keyboardType="phone-pad"
                leftIcon={
                  <Ionicons
                    name="call-outline"
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                }
              />
            </View>
          </View>

          {/* Note: Address and Emergency Contact fields can be added if backend supports them */}

          {/* Info Note */}
          <View style={styles.infoNote}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={Theme.colors.primary}
            />
            <Text style={styles.infoNoteText}>
              Các trường có dấu (*) là bắt buộc. Thông tin của bạn được bảo mật
              theo chính sách bảo mật của chúng tôi.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  saveButton: {
    fontSize: 16,
    fontWeight: "600",
    color: Theme.colors.primary,
  },
  saveButtonDisabled: {
    color: Theme.colors.textTertiary,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 12,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 36,
    fontWeight: "600",
    color: "#fff",
  },
  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: Theme.colors.background,
  },
  avatarHint: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
  },
  section: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Theme.colors.text,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: Theme.colors.text,
    marginBottom: 8,
  },
  infoNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: `${Theme.colors.primary}10`,
    padding: 16,
    borderRadius: Theme.radius.lg,
    gap: 12,
  },
  infoNoteText: {
    flex: 1,
    fontSize: 13,
    color: Theme.colors.textSecondary,
    lineHeight: 18,
  },
} as const;
