import { Text } from "@/components/Themed";
import { Input } from "@/components/ui";
import { PetGender, PetSpecies } from "@/constants/Enums";
import { useCreatePet } from "@/lib/hooks/usePets";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  Activity,
  ArrowLeft,
  Bird,
  Calendar,
  Cat,
  CircleAlert,
  CircleCheck,
  CircleQuestionMark,
  Dog,
  Fish,
  Mars,
  Palette,
  PawPrint,
  QrCode,
  Rabbit,
  Scale,
  Squirrel,
  Stethoscope,
  Transgender,
  TriangleAlert,
  Turtle,
  Venus,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";

const SPECIES_OPTIONS = [
  { label: "Chó", value: PetSpecies.DOG, Icon: Dog },
  { label: "Mèo", value: PetSpecies.CAT, Icon: Cat },
  { label: "Chim", value: PetSpecies.BIRD, Icon: Bird },
  { label: "Thỏ", value: PetSpecies.RABBIT, Icon: Rabbit },
  { label: "Hamster", value: PetSpecies.HAMSTER, Icon: Squirrel },
  { label: "Cá", value: PetSpecies.FISH, Icon: Fish },
  { label: "Bò Sát", value: PetSpecies.REPTILE, Icon: Turtle },
  { label: "Khác", value: PetSpecies.OTHER, Icon: CircleQuestionMark },
];

const GENDER_OPTIONS = [
  { label: "Đực", value: PetGender.MALE, Icon: Mars },
  { label: "Cái", value: PetGender.FEMALE, Icon: Venus },
  { label: "Không rõ", value: PetGender.UNKNOWN, Icon: Transgender },
];

export default function AddPetScreen() {
  const createPet = useCreatePet();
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

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên thú cưng");
      return;
    }

    try {
      await createPet.mutateAsync({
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
      });

      Alert.alert("Thành công", "Đã thêm thú cưng mới", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      Alert.alert("Lỗi", error?.message || "Không thể thêm thú cưng");
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: "#F8F9FE" }}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Premium Gradient Header */}
        <LinearGradient
          colors={["#FF6B35", "#FF8557", "#FFA07A"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingTop: 32,
            paddingBottom: 20,
            paddingHorizontal: 20,
            shadowColor: "#FF6B35",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.18,
            shadowRadius: 12,
            elevation: 6,
          }}
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text
                className="text-3xl font-bold text-white"
                style={{ letterSpacing: -0.6, color: "#fff" }}
              >
                Thêm Thú Cưng
              </Text>
              <Text
                className="text-sm text-white mt-1"
                style={{ opacity: 0.9, letterSpacing: 0.2, color: "#fff" }}
              >
                Đăng ký bé yêu của bạn
              </Text>
            </View>
            <TouchableOpacity
              className="w-11 h-11 rounded-xl items-center justify-center"
              style={{
                backgroundColor: "rgba(255,255,255,0.25)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 4,
              }}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <ArrowLeft size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            padding: 20,
            paddingTop: 24,
            paddingBottom: 200,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Basic Info Section - Premium Card */}
          <View className="mb-6">
            <View className="flex-row items-center mb-5">
              <View
                className="w-12 h-12 rounded-2xl items-center justify-center mr-3"
                style={{
                  backgroundColor: "#FFF5F0",
                  shadowColor: "#FF6B35",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.15,
                  shadowRadius: 8,
                  elevation: 6,
                }}
              >
                <PawPrint size={24} color="#FF6B35" />
              </View>
              <View>
                <Text
                  className="text-2xl font-bold text-text"
                  style={{ letterSpacing: -0.3 }}
                >
                  Thông Tin Cơ Bản
                </Text>
              </View>
            </View>

            <View
              className="bg-white rounded-3xl p-5"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.08,
                shadowRadius: 12,
                elevation: 8,
              }}
            >
              <Input
                label="Tên thú cưng"
                value={formData.name}
                onChangeText={(text) =>
                  setFormData({ ...formData, name: text })
                }
                placeholder="Ví dụ: Milu, Lucky..."
                required
              />

              <View className="mb-4">
                <Text className="text-sm font-bold text-text mb-3">
                  Loài <Text className="text-error">*</Text>
                </Text>
                <View className="flex-row flex-wrap gap-2.5">
                  {SPECIES_OPTIONS.map((option) => {
                    const isSelected = formData.species === option.value;
                    const iconColor = isSelected ? "#FF6B35" : "#9CA3AF";
                    const Icon = option.Icon;

                    return (
                      <TouchableOpacity
                        key={option.value}
                        className="px-4 py-3 rounded-2xl"
                        style={{
                          backgroundColor: isSelected ? "#FF6B3515" : "#F9FAFB",
                          borderWidth: 2,
                          borderColor: isSelected ? "#FF6B35" : "transparent",
                          shadowColor: isSelected ? "#FF6B35" : "transparent",
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: isSelected ? 0.18 : 0,
                          shadowRadius: 8,
                          elevation: isSelected ? 4 : 0,
                        }}
                        onPress={() =>
                          setFormData({ ...formData, species: option.value })
                        }
                        activeOpacity={0.7}
                      >
                        <View className="flex-row items-center gap-2">
                          <Icon size={18} color={iconColor} />
                          <Text
                            style={{
                              fontSize: 14,
                              fontWeight: "600",
                              color: isSelected ? "#FF6B35" : "#374151",
                              letterSpacing: -0.2,
                            }}
                          >
                            {option.label}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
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

              <View className="mb-2">
                <Text className="text-sm font-bold text-text mb-3">
                  Giới tính
                </Text>
                <View className="flex-row gap-3">
                  {GENDER_OPTIONS.map((option) => {
                    const Icon = option.Icon;

                    return (
                      <TouchableOpacity
                        key={option.value}
                        className="flex-1 flex-row items-center justify-center gap-2 py-4 rounded-2xl"
                        style={{
                          backgroundColor:
                            formData.gender === option.value
                              ? "#FF6B3515"
                              : "#F9FAFB",
                          borderWidth: 2,
                          borderColor:
                            formData.gender === option.value
                              ? "#FF6B35"
                              : "transparent",
                          shadowColor:
                            formData.gender === option.value
                              ? "#FF6B35"
                              : "transparent",
                          shadowOffset: { width: 0, height: 3 },
                          shadowOpacity:
                            formData.gender === option.value ? 0.2 : 0,
                          shadowRadius: 6,
                          elevation: formData.gender === option.value ? 3 : 0,
                        }}
                        onPress={() =>
                          setFormData({ ...formData, gender: option.value })
                        }
                        activeOpacity={0.7}
                      >
                        <Icon
                          size={18}
                          color={
                            formData.gender === option.value
                              ? "#FF6B35"
                              : "#9CA3AF"
                          }
                        />
                        <Text
                          style={{
                            fontSize: 14,
                            fontWeight: "600",
                            color:
                              formData.gender === option.value
                                ? "#FF6B35"
                                : "#6B7280",
                          }}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          </View>

          {/* Physical Info Section - Premium Card */}
          <View className="mb-6">
            <View className="flex-row items-center mb-5">
              <View
                className="w-12 h-12 rounded-2xl items-center justify-center mr-3"
                style={{
                  backgroundColor: "#EBF5FF",
                  shadowColor: "#4A90D9",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.15,
                  shadowRadius: 8,
                  elevation: 6,
                }}
              >
                <Activity size={24} color="#4A90D9" />
              </View>
              <View>
                <Text
                  className="text-2xl font-bold text-text"
                  style={{ letterSpacing: -0.3 }}
                >
                  Đặc Điểm
                </Text>
              </View>
            </View>

            <View
              className="bg-white rounded-3xl p-5"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.08,
                shadowRadius: 12,
                elevation: 8,
              }}
            >
              <Input
                label="Ngày sinh"
                value={formData.dateOfBirth}
                onChangeText={(text) =>
                  setFormData({ ...formData, dateOfBirth: text })
                }
                placeholder="YYYY-MM-DD"
                leftIcon={<Calendar size={20} color="#6F767E" />}
              />

              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Input
                    label="Cân nặng (kg)"
                    value={formData.weight}
                    onChangeText={(text) =>
                      setFormData({ ...formData, weight: text })
                    }
                    placeholder="5.5"
                    keyboardType="decimal-pad"
                    leftIcon={<Scale size={20} color="#6F767E" />}
                  />
                </View>
                <View className="flex-1">
                  <Input
                    label="Màu sắc"
                    value={formData.color}
                    onChangeText={(text) =>
                      setFormData({ ...formData, color: text })
                    }
                    placeholder="Vàng, trắng..."
                    leftIcon={<Palette size={20} color="#6F767E" />}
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
                leftIcon={<QrCode size={20} color="#6F767E" />}
              />
            </View>
          </View>

          {/* Medical Info Section - Premium Card */}
          <View className="mb-6">
            <View className="flex-row items-center mb-5">
              <View
                className="w-12 h-12 rounded-2xl items-center justify-center mr-3"
                style={{
                  backgroundColor: "#FFEEF0",
                  shadowColor: "#E74C3C",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.15,
                  shadowRadius: 8,
                  elevation: 6,
                }}
              >
                <Stethoscope size={24} color="#E74C3C" />
              </View>
              <View>
                <Text
                  className="text-2xl font-bold text-text"
                  style={{ letterSpacing: -0.3 }}
                >
                  Thông Tin Y Tế
                </Text>
              </View>
            </View>

            <View
              className="bg-white rounded-3xl p-5"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.08,
                shadowRadius: 12,
                elevation: 8,
              }}
            >
              <Input
                label="Dị ứng"
                value={formData.allergies}
                onChangeText={(text) =>
                  setFormData({ ...formData, allergies: text })
                }
                placeholder="Dị ứng thức ăn, thuốc..."
                multiline
                numberOfLines={3}
                leftIcon={<TriangleAlert size={20} color="#6F767E" />}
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
                leftIcon={<CircleAlert size={20} color="#6F767E" />}
              />
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Buttons - Premium Design */}
        <View
          className="absolute bottom-0 left-0 right-0 px-5 py-5"
          style={{
            backgroundColor: "rgba(255,255,255,0.98)",
            borderTopWidth: 1,
            borderTopColor: "rgba(0,0,0,0.05)",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.1,
            shadowRadius: 16,
            elevation: 16,
          }}
        >
          <View className="flex-row gap-4">
            <TouchableOpacity
              onPress={() => router.back()}
              className="flex-1 py-4 rounded-2xl items-center justify-center"
              style={{
                backgroundColor: "#F3F4F6",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 4,
                elevation: 2,
              }}
              activeOpacity={0.7}
            >
              <Text
                className="text-base font-bold text-gray-700"
                style={{ letterSpacing: -0.2 }}
              >
                Hủy
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={createPet.isPending}
              className="flex-[2] py-4 rounded-2xl overflow-hidden"
              style={{
                backgroundColor: createPet.isPending
                  ? "#FF6B3520"
                  : "#FF6B3515",
                borderWidth: 2,
                borderColor: "#FF6B35",
                opacity: createPet.isPending ? 0.7 : 1,
                shadowColor: "#FF6B35",
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 4,
              }}
              activeOpacity={0.8}
            >
              {createPet.isPending ? (
                <Text
                  className="text-base font-bold text-center"
                  style={{ letterSpacing: -0.2, color: "#FF6B35" }}
                >
                  Đang thêm...
                </Text>
              ) : (
                <View className="flex-row items-center justify-center gap-2">
                  <CircleCheck size={24} color="#FF6B35" />
                  <Text
                    className="text-lg font-bold"
                    style={{ letterSpacing: -0.3, color: "#FF6B35" }}
                  >
                    Thêm Thú Cưng
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
