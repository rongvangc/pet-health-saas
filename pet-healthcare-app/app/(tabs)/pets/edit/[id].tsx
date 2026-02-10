import { Ionicons } from "@/components/Ionicons";
import { Text } from "@/components/Themed";
import { Avatar, Button, Card, Input, Loading } from "@/components/ui";
import { PetGender, PetSpecies } from "@/constants/Enums";
import { Theme } from "@/constants/Theme";
import { useDeletePet, usePet, useUpdatePet } from "@/lib/hooks/usePets";
import { Picker } from "@react-native-picker/picker";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SPECIES_OPTIONS = [
  { label: "🐕 Chó", value: PetSpecies.DOG, icon: "paw" },
  { label: "🐈 Mèo", value: PetSpecies.CAT, icon: "paw" },
  { label: "🐦 Chim", value: PetSpecies.BIRD, icon: "paw" },
  { label: "🐰 Thỏ", value: PetSpecies.RABBIT, icon: "paw" },
  { label: "🐹 Hamster", value: PetSpecies.HAMSTER, icon: "paw" },
  { label: "🐠 Cá", value: PetSpecies.FISH, icon: "fish" },
  { label: "🦎 Bò Sát", value: PetSpecies.REPTILE, icon: "paw" },
  { label: "Khác", value: PetSpecies.OTHER, icon: "paw" },
];

const GENDER_OPTIONS = [
  { label: "Đực", value: PetGender.MALE, icon: "male" },
  { label: "Cái", value: PetGender.FEMALE, icon: "female" },
  { label: "Không rõ", value: PetGender.UNKNOWN, icon: "help-circle" },
];

export default function EditPetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: pet, isLoading } = usePet(id!);
  const updatePet = useUpdatePet();
  const deletePet = useDeletePet();

  const [formData, setFormData] = useState({
    name: "",
    species: PetSpecies.DOG,
    breed: "",
    dateOfBirth: "",
    gender: PetGender.MALE,
    weight: "",
    color: "",
    microchipNumber: "",
    allergies: "",
    specialConditions: "",
  });

  useEffect(() => {
    if (pet) {
      setFormData({
        name: pet.name || "",
        species: pet.species || PetSpecies.DOG,
        breed: pet.breed || "",
        dateOfBirth: pet.dateOfBirth || "",
        gender: pet.gender || PetGender.MALE,
        weight: pet.weight?.toString() || "",
        color: pet.color || "",
        microchipNumber: pet.microchipNumber || "",
        allergies: pet.allergies || "",
        specialConditions: pet.specialConditions || "",
      });
    }
  }, [pet]);

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên thú cưng");
      return;
    }

    try {
      await updatePet.mutateAsync({
        id: id!,
        data: {
          name: formData.name.trim(),
          species: formData.species,
          breed: formData.breed || undefined,
          dateOfBirth: formData.dateOfBirth || undefined,
          gender: formData.gender,
          weight: formData.weight ? parseFloat(formData.weight) : undefined,
          color: formData.color || undefined,
          microchipNumber: formData.microchipNumber || undefined,
          allergies: formData.allergies || undefined,
          specialConditions: formData.specialConditions || undefined,
        },
      });

      Alert.alert("Thành công", "Đã cập nhật thông tin thú cưng", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      Alert.alert("Lỗi", error?.message || "Không thể cập nhật thú cưng");
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Xác nhận xóa",
      `Bạn có chắc chắn muốn xóa ${formData.name}? Hành động này không thể hoàn tác.`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              await deletePet.mutateAsync(id!);
              Alert.alert("Thành công", "Đã xóa thú cưng", [
                {
                  text: "OK",
                  onPress: () => router.replace("/pets"),
                },
              ]);
            } catch (error: any) {
              Alert.alert("Lỗi", error?.message || "Không thể xóa thú cưng");
            }
          },
        },
      ],
    );
  };

  if (isLoading) {
    return <Loading text="Đang tải thông tin thú cưng..." />;
  }

  if (!pet) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color={Theme.colors.error} />
          <Text style={styles.errorText}>Không tìm thấy thú cưng</Text>
          <Button variant="primary" onPress={() => router.back()}>
            Quay lại
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <LinearGradient
          colors={[Theme.colors.primary, Theme.colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Avatar
              size="xl"
              source={pet.photoUrl ? { uri: pet.photoUrl } : undefined}
              fallback={formData.name[0] || "P"}
            />
            <Text style={styles.headerTitle}>Chỉnh Sửa Thông Tin</Text>
            <Text style={styles.headerSubtitle}>{pet.name}</Text>
          </View>
        </LinearGradient>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Basic Info Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons
                name="information-circle"
                size={20}
                color={Theme.colors.primary}
              />
              <Text style={styles.sectionTitle}>Thông Tin Cơ Bản</Text>
            </View>

            <Card variant="outlined" style={styles.formCard}>
              <Input
                label="Tên thú cưng"
                value={formData.name}
                onChangeText={(text) =>
                  setFormData({ ...formData, name: text })
                }
                placeholder="Ví dụ: Milu, Lucky..."
                required
              />

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  Loài <Text style={styles.required}>*</Text>
                </Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={formData.species}
                    onValueChange={(value) =>
                      setFormData({ ...formData, species: value })
                    }
                    style={styles.picker}
                    dropdownIconColor={Theme.colors.textSecondary}
                  >
                    {SPECIES_OPTIONS.map((option) => (
                      <Picker.Item
                        key={option.value}
                        label={option.label}
                        value={option.value}
                      />
                    ))}
                  </Picker>
                </View>
              </View>

              <Input
                label="Giống"
                value={formData.breed}
                onChangeText={(text) =>
                  setFormData({ ...formData, breed: text })
                }
                placeholder="Ví dụ: Poodle, Persian..."
              />

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Giới tính</Text>
                <View style={styles.genderSelector}>
                  {GENDER_OPTIONS.map((option) => (
                    <TouchableOpacity
                      key={option.value}
                      style={[
                        styles.genderOption,
                        formData.gender === option.value &&
                          styles.genderOptionSelected,
                      ]}
                      onPress={() =>
                        setFormData({ ...formData, gender: option.value })
                      }
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={option.icon as any}
                        size={20}
                        color={
                          formData.gender === option.value
                            ? "#fff"
                            : Theme.colors.textSecondary
                        }
                      />
                      <Text
                        style={[
                          styles.genderOptionText,
                          formData.gender === option.value &&
                            styles.genderOptionTextSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </Card>
          </View>

          {/* Physical Info Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons
                name="body"
                size={20}
                color={Theme.colors.accent.blue}
              />
              <Text style={styles.sectionTitle}>Đặc Điểm</Text>
            </View>

            <Card variant="outlined" style={styles.formCard}>
              <Input
                label="Ngày sinh"
                value={formData.dateOfBirth}
                onChangeText={(text) =>
                  setFormData({ ...formData, dateOfBirth: text })
                }
                placeholder="YYYY-MM-DD"
                leftIcon={
                  <Ionicons
                    name="calendar-outline"
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                }
              />

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Input
                    label="Cân nặng (kg)"
                    value={formData.weight}
                    onChangeText={(text) =>
                      setFormData({ ...formData, weight: text })
                    }
                    placeholder="5.5"
                    keyboardType="decimal-pad"
                    leftIcon={
                      <Ionicons
                        name="fitness-outline"
                        size={20}
                        color={Theme.colors.textSecondary}
                      />
                    }
                  />
                </View>
                <View style={styles.halfInput}>
                  <Input
                    label="Màu sắc"
                    value={formData.color}
                    onChangeText={(text) =>
                      setFormData({ ...formData, color: text })
                    }
                    placeholder="Vàng, trắng..."
                    leftIcon={
                      <Ionicons
                        name="color-palette-outline"
                        size={20}
                        color={Theme.colors.textSecondary}
                      />
                    }
                  />
                </View>
              </View>

              <Input
                label="Số microchip"
                value={formData.microchipNumber}
                onChangeText={(text) =>
                  setFormData({ ...formData, microchipNumber: text })
                }
                placeholder="982..."
                leftIcon={
                  <Ionicons
                    name="hardware-chip-outline"
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                }
              />
            </Card>
          </View>

          {/* Medical Info Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="medical" size={20} color={Theme.colors.error} />
              <Text style={styles.sectionTitle}>Thông Tin Y Tế</Text>
            </View>

            <Card variant="outlined" style={styles.formCard}>
              <Input
                label="Dị ứng"
                value={formData.allergies}
                onChangeText={(text) =>
                  setFormData({ ...formData, allergies: text })
                }
                placeholder="Dị ứng thức ăn, thuốc..."
                multiline
                numberOfLines={3}
                leftIcon={
                  <Ionicons
                    name="warning-outline"
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                }
              />

              <Input
                label="Tình trạng đặc biệt"
                value={formData.specialConditions}
                onChangeText={(text) =>
                  setFormData({ ...formData, specialConditions: text })
                }
                placeholder="Bệnh mãn tính, điều kiện đặc biệt..."
                multiline
                numberOfLines={3}
                leftIcon={
                  <Ionicons
                    name="alert-circle-outline"
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                }
              />
            </Card>
          </View>

          {/* Buttons */}
          <View style={styles.buttons}>
            <Button
              variant="ghost"
              onPress={() => router.back()}
              style={styles.button}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              onPress={handleSubmit}
              loading={updatePet.isPending}
              style={[styles.button, styles.submitButton]}
            >
              Lưu Thay Đổi
            </Button>
          </View>

          <View style={{ height: Theme.spacing.xxl }} />
        </ScrollView>
      </KeyboardAvoidingView>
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
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Theme.spacing.xl,
    backgroundColor: Theme.colors.background,
    gap: Theme.spacing.md,
  },
  errorText: {
    fontSize: Theme.typography.size.lg,
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.md,
  },
  header: {
    paddingTop: Theme.spacing.xxxl,
    paddingBottom: Theme.spacing.xxl,
    paddingHorizontal: Theme.spacing.lg,
    borderBottomLeftRadius: Theme.radius.xxl,
    borderBottomRightRadius: Theme.radius.xxl,
  },
  backButton: {
    position: "absolute",
    top: Theme.spacing.xl,
    left: Theme.spacing.base,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  deleteButton: {
    position: "absolute",
    top: Theme.spacing.xl,
    right: Theme.spacing.base,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Theme.colors.error + "40",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  headerContent: {
    alignItems: "center",
    paddingTop: Theme.spacing.md,
  },
  headerTitle: {
    fontSize: Theme.typography.size.xl,
    fontWeight: Theme.typography.weight.bold,
    color: "#fff",
    marginTop: Theme.spacing.md,
  },
  headerSubtitle: {
    fontSize: Theme.typography.size.base,
    color: "rgba(255,255,255,0.8)",
    marginTop: Theme.spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xl,
  },
  section: {
    marginBottom: Theme.spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.lg,
    gap: Theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: Theme.typography.size.md,
    fontWeight: Theme.typography.weight.semibold,
    color: Theme.colors.text,
  },
  formCard: {
    marginHorizontal: Theme.spacing.lg,
  },
  inputGroup: {
    marginBottom: Theme.spacing.md,
  },
  label: {
    fontSize: Theme.typography.size.sm,
    fontWeight: Theme.typography.weight.medium,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xs,
  },
  required: {
    color: Theme.colors.error,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.surfaceSecondary,
    overflow: "hidden",
  },
  picker: {
    height: 50,
    color: Theme.colors.text,
  },
  genderSelector: {
    flexDirection: "row",
    gap: Theme.spacing.sm,
  },
  genderOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    backgroundColor: Theme.colors.surface,
    gap: Theme.spacing.xs,
  },
  genderOptionSelected: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  genderOptionText: {
    fontSize: Theme.typography.size.sm,
    color: Theme.colors.textSecondary,
    fontWeight: Theme.typography.weight.medium,
  },
  genderOptionTextSelected: {
    color: "#fff",
  },
  row: {
    flexDirection: "row",
    gap: Theme.spacing.md,
  },
  halfInput: {
    flex: 1,
  },
  buttons: {
    flexDirection: "row",
    paddingHorizontal: Theme.spacing.lg,
    gap: Theme.spacing.md,
    marginTop: Theme.spacing.lg,
  },
  button: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
} as const;
