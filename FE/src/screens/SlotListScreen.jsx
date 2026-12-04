import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ImageBackground,
} from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AppSizes, AppColors, AppFonts, getTheme } from "../constants/theme";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { styles as authStyles } from "../styles/authStyles";

export default function SlotListScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const API_URL = process.env.EXPO_PUBLIC_API_URL;
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchSlots();
  }, []);

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      if (searchQuery.length >= 2 || searchQuery.length === 0) {
        fetchSlots();
      }
    }, 500);

    return () => clearTimeout(delaySearch);
  }, [searchQuery]);

  const fetchSlots = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/slots?search=${searchQuery}`);
      const data = await res.json();
      console.log("Fetch slots response:", data);
      const arr = Array.isArray(data) ? data : data.slots || [];
      const formatted = arr.map((s) => ({
        _id: s._id,
        name: s.title || t("slotList.noName"),
        address: s.address || t("slotList.noAddress"),
        price: s.pricePerPerson
          ? `${s.pricePerPerson.toLocaleString()}đ${t("slotList.perPerson")}`
          : "",
        remaining:
          s.maxPlayers != null && s.currentPlayers != null
            ? s.maxPlayers - s.currentPlayers
            : null,
        time: `${s.startTime} - ${s.endTime}`,
        image: s.images?.[0] || s.court?.images?.[0] || null,
        raw: s,
      }));
      setSlots(formatted);
    } catch (err) {
      console.log("Fetch slots error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchSlots();
    setRefreshing(false);
  };

  const openDetail = (slot) => {
    navigation.navigate("SlotDetailScreen", { slotId: slot._id });
  };

  const SlotItem = ({ item }) => (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardTouchable}
        onPress={() => openDetail(item)}
        activeOpacity={0.7}
      >
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Ionicons name="calendar" size={32} color={AppColors.white} />
          </View>
        )}
        <View style={styles.slotInfo}>
          <Text style={styles.slotName} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.address} numberOfLines={2}>
            {item.address}
          </Text>
          {item.remaining != null && (
            <Text style={styles.remaining}>
              Còn {item.remaining} chỗ
            </Text>
          )}
          <View style={styles.row}>
            <Text style={styles.price}>{item.price}</Text>
            <Text style={styles.time}>{item.time}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={AppColors.gray500} />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={theme.backgroundImage1}
        style={authStyles.background}
        resizeMode="cover"
      >
        <LinearGradient
          colors={["#C9FF94", "#7CB342", "#2D6A4F"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={AppColors.white} />
          </TouchableOpacity>
          <Text style={styles.title}>Danh sách Slot</Text>
          <View style={styles.backButton} />
        </LinearGradient>

        {loading && slots.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={AppColors.secondary} />
            <Text style={styles.loadingText}>{t("common.loading")}</Text>
          </View>
        ) : (
          <FlatList
            data={slots}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => <SlotItem item={item} />}
            contentContainerStyle={slots.length === 0 ? styles.emptyList : styles.list}
            ItemSeparatorComponent={() => <View style={{ height: AppSizes.md }} />}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[AppColors.secondary]}
                tintColor={AppColors.secondary}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="calendar-outline" size={64} color={AppColors.gray400} />
                <Text style={styles.emptyText}>Chưa có slot nào</Text>
                <Text style={styles.emptySubtext}>Hãy thử lại sau</Text>
              </View>
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    shadowColor: '#0D532B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  list: {
    padding: AppSizes.lg,
    paddingBottom: AppSizes.xxl * 3,
  },
  emptyList: {
    flex: 1,
    paddingBottom: AppSizes.xxl * 3,
  },
  card: {
    backgroundColor: 'rgba(204, 250, 190, 0.90)',
    borderRadius: AppSizes.radiusLg,
    padding: AppSizes.md,
    shadowColor: AppColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: AppColors.secondary,
  },
  cardTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: AppSizes.radiusMd,
    marginRight: AppSizes.md,
    borderWidth: 2,
    borderColor: AppColors.primary,
  },
  imagePlaceholder: {
    backgroundColor: AppColors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotInfo: {
    flex: 1,
  },
  slotName: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.xs,
  },
  address: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginBottom: AppSizes.xs,
  },
  remaining: {
    fontSize: AppFonts.sm,
    color: AppColors.primary,
    fontWeight: AppFonts.semiBold,
    marginBottom: AppSizes.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: AppFonts.md,
    color: AppColors.secondary,
    fontWeight: AppFonts.bold,
  },
  time: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: AppSizes.md,
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: AppSizes.xl,
  },
  emptyText: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    marginTop: AppSizes.lg,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginTop: AppSizes.sm,
    textAlign: 'center',
  },
});
