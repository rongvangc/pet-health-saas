import { Ionicons } from "@/components/Ionicons";
import { router, Stack } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
    FlatList,
    Keyboard,
    Text,
    TextInput,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Theme } from "@/constants/Theme";

type SearchCategory = "all" | "pets" | "clinics" | "records";

interface SearchResult {
  id: string;
  type: "pet" | "clinic" | "record" | "appointment";
  title: string;
  subtitle: string;
  image?: string;
}

// Mock search results
const mockResults: SearchResult[] = [
  {
    id: "1",
    type: "pet",
    title: "Miu",
    subtitle: "Mèo Anh lông ngắn • 2 tuổi",
  },
  { id: "2", type: "pet", title: "Lucky", subtitle: "Chó Corgi • 3 tuổi" },
  {
    id: "3",
    type: "clinic",
    title: "Phòng khám Thú Y ABC",
    subtitle: "123 Nguyễn Văn Linh, Q.7",
  },
  {
    id: "4",
    type: "clinic",
    title: "Pet Hospital Central",
    subtitle: "456 Lê Văn Việt, Q.9",
  },
  {
    id: "5",
    type: "record",
    title: "Khám tổng quát - Miu",
    subtitle: "15/01/2026 • Dr. Nguyễn Văn A",
  },
  {
    id: "6",
    type: "appointment",
    title: "Tiêm phòng - Lucky",
    subtitle: "20/02/2026 • 09:00 sáng",
  },
];

const recentSearches = ["Miu", "Tiêm phòng", "Phòng khám Q7", "Xét nghiệm máu"];

function getResultIcon(type: SearchResult["type"]) {
  switch (type) {
    case "pet":
      return { name: "paw", color: Theme.colors.primary };
    case "clinic":
      return { name: "medical", color: Theme.colors.success };
    case "record":
      return { name: "document-text", color: Theme.colors.warning };
    case "appointment":
      return { name: "calendar", color: Theme.colors.secondary };
    default:
      return { name: "search", color: Theme.colors.textSecondary };
  }
}

function SearchResultItem({
  item,
  onPress,
}: {
  item: SearchResult;
  onPress: () => void;
}) {
  const icon = getResultIcon(item.type);

  return (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.resultIcon, { backgroundColor: `${icon.color}15` }]}>
        <Ionicons name={icon.name as any} size={20} color={icon.color} />
      </View>
      <View style={styles.resultContent}>
        <Text style={styles.resultTitle}>{item.title}</Text>
        <Text style={styles.resultSubtitle}>{item.subtitle}</Text>
      </View>
      <Ionicons
        name="chevron-forward"
        size={20}
        color={Theme.colors.textTertiary}
      />
    </TouchableOpacity>
  );
}

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SearchCategory>("all");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const categories: { key: SearchCategory; label: string; icon: string }[] = [
    { key: "all", label: "Tất cả", icon: "apps" },
    { key: "pets", label: "Thú cưng", icon: "paw" },
    { key: "clinics", label: "Phòng khám", icon: "medical" },
    { key: "records", label: "Hồ sơ", icon: "document-text" },
  ];

  const performSearch = useCallback(
    (searchQuery: string, searchCategory: SearchCategory) => {
      // Clear previous timeout
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      if (!searchQuery.trim()) {
        setResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);

      // Debounce search
      searchTimeoutRef.current = setTimeout(() => {
        // Filter mock results based on query and category
        const filtered = mockResults.filter((item) => {
          const matchesQuery =
            item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.subtitle.toLowerCase().includes(searchQuery.toLowerCase());

          if (searchCategory === "all") return matchesQuery;

          const categoryMap: Record<SearchCategory, SearchResult["type"][]> = {
            all: ["pet", "clinic", "record", "appointment"],
            pets: ["pet"],
            clinics: ["clinic"],
            records: ["record", "appointment"],
          };

          return (
            matchesQuery && categoryMap[searchCategory].includes(item.type)
          );
        });

        setResults(filtered);
        setIsSearching(false);
      }, 300);
    },
    [],
  );

  const handleQueryChange = (text: string) => {
    setQuery(text);
    performSearch(text, category);
  };

  const handleCategoryChange = (newCategory: SearchCategory) => {
    setCategory(newCategory);
    performSearch(query, newCategory);
  };

  const handleResultPress = (item: SearchResult) => {
    Keyboard.dismiss();
    switch (item.type) {
      case "pet":
        router.push(`/pets/${item.id}`);
        break;
      case "clinic":
        router.push(`/clinics/${item.id}`);
        break;
      case "record":
        router.push(`/records/${item.id}`);
        break;
      case "appointment":
        router.push(`/appointments/${item.id}`);
        break;
    }
  };

  const handleRecentSearch = (search: string) => {
    setQuery(search);
    performSearch(search, category);
  };

  const clearSearch = () => {
    setQuery("");
    setResults([]);
  };

  const renderHeader = () => (
    <View>
      {/* Category Filters */}
      <View style={styles.categoryContainer}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            style={[
              styles.categoryChip,
              category === cat.key && styles.categoryChipActive,
            ]}
            onPress={() => handleCategoryChange(cat.key)}
          >
            <Ionicons
              name={cat.icon as any}
              size={16}
              color={category === cat.key ? "#fff" : Theme.colors.textSecondary}
            />
            <Text
              style={[
                styles.categoryChipText,
                category === cat.key && styles.categoryChipTextActive,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Searches */}
      {!query && (
        <View style={styles.recentContainer}>
          <View style={styles.recentHeader}>
            <Text style={styles.recentTitle}>Tìm kiếm gần đây</Text>
            <TouchableOpacity>
              <Text style={styles.clearRecentText}>Xóa</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.recentTags}>
            {recentSearches.map((search, index) => (
              <TouchableOpacity
                key={index}
                style={styles.recentTag}
                onPress={() => handleRecentSearch(search)}
              >
                <Ionicons
                  name="time-outline"
                  size={14}
                  color={Theme.colors.textTertiary}
                />
                <Text style={styles.recentTagText}>{search}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Results count */}
      {query && results.length > 0 && (
        <Text style={styles.resultsCount}>
          Tìm thấy {results.length} kết quả cho "{query}"
        </Text>
      )}
    </View>
  );

  const renderEmptyState = () => {
    if (!query) return null;

    return (
      <View style={styles.emptyState}>
        <View style={styles.emptyIcon}>
          <Ionicons
            name="search-outline"
            size={48}
            color={Theme.colors.textTertiary}
          />
        </View>
        <Text style={styles.emptyTitle}>Không tìm thấy kết quả</Text>
        <Text style={styles.emptySubtitle}>
          Thử tìm kiếm với từ khóa khác hoặc thay đổi bộ lọc
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />

      {/* Custom Header with Search */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.searchRow}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={Theme.colors.text} />
          </TouchableOpacity>
          <View style={styles.searchInputContainer}>
            <Ionicons
              name="search"
              size={20}
              color={Theme.colors.textTertiary}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm thú cưng, phòng khám, hồ sơ..."
              placeholderTextColor={Theme.colors.textTertiary}
              value={query}
              onChangeText={handleQueryChange}
              autoFocus
              returnKeyType="search"
            />
            {query && (
              <TouchableOpacity onPress={clearSearch}>
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={Theme.colors.textTertiary}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        renderItem={({ item }) => (
          <SearchResultItem
            item={item}
            onPress={() => handleResultPress(item)}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 20 },
          !query || results.length === 0 ? styles.emptyListContent : undefined,
        ]}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    backgroundColor: Theme.colors.surface,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    padding: 4,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.background,
    borderRadius: Theme.radius.lg,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Theme.colors.text,
  },
  listContent: {
    padding: 16,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  categoryChipActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: "500",
    color: Theme.colors.textSecondary,
  },
  categoryChipTextActive: {
    color: "#fff",
  },
  recentContainer: {
    marginBottom: 20,
  },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Theme.colors.text,
  },
  clearRecentText: {
    fontSize: 14,
    color: Theme.colors.primary,
  },
  recentTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  recentTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.full,
  },
  recentTagText: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
  },
  resultsCount: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    marginBottom: 16,
  },
  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.lg,
    padding: 16,
  },
  resultIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  resultContent: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Theme.colors.text,
    marginBottom: 2,
  },
  resultSubtitle: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
  },
  separator: {
    height: 12,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Theme.colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    textAlign: "center",
  },
} as const satisfies Record<string, ViewStyle | TextStyle>;
