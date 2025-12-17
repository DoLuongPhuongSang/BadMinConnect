import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { Typography } from "../components/ui/Typography";
import { AppSizes, AppColors, getTheme } from "../constants/theme";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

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
        // include remaining slots if data available
        remaining:
          s.maxPlayers != null && s.currentPlayers != null
            ? s.maxPlayers - s.currentPlayers
            : null,
        time: `${s.startTime} - ${s.endTime}`,
        image: s.images?.[0] || null,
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
    navigation.navigate("SlotDetail", { slotId: slot._id });
  };

  const SlotItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.slotItem, { backgroundColor: theme.sectionBg }]}
      onPress={() => openDetail(item)}
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Ionicons name="calendar" size={32} color={AppColors.white} />
        </View>
      )}
      <View style={styles.slotInfo}>
        <Typography variant="heading4" style={{ color: theme.textPrimary }}>
          {item.name}
        </Typography>
        <Typography
          variant="placeholder"
          style={{ color: theme.textSecondary }}
        >
          {item.address}
        </Typography>
        {item.remaining != null && (
          <Typography
            variant="smallText"
            style={{
              color: darkMode ? AppColors.secondaryLight : AppColors.primary,
              marginTop: 6,
            }}
          >
            Còn {item.remaining} chỗ
          </Typography>
        )}
        <View style={styles.row}>
          <Typography variant="mediumText" style={{ color: theme.textPrimary }}>
            {item.price}
          </Typography>
          <Typography
            variant="smallText"
            style={{ color: theme.textSecondary }}
          >
            {item.time}
          </Typography>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.wrapper, { backgroundColor: theme.cardBg }]}>
      <View style={[styles.header, { backgroundColor: theme.sectionBg }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons
            name="chevron-back"
            size={24}
            color={darkMode ? AppColors.secondaryLight : AppColors.primary}
          />
        </TouchableOpacity>
        <Typography
          variant="heading2"
          style={[styles.headerTitle, { color: theme.textPrimary }]}
        >
          {t("slotList.title")}
        </Typography>
        <View style={{ width: 24 }} />
      </View>

      {loading && slots.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={AppColors.primary} />
        </View>
      ) : (
        <FlatList
          data={slots}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => <SlotItem item={item} />}
          contentContainerStyle={
            slots.length === 0 ? styles.emptyListContent : styles.container
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[AppColors.primary]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: AppColors.backgroundWhite },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "white",
    backgroundColor: AppColors.white,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
  },

  container: { paddingVertical: AppSizes.md },

  slotItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    marginHorizontal: AppSizes.lg,
    marginVertical: AppSizes.sm,
    borderRadius: 12,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 4,
    elevation: 2,
  },

  image: {
    width: AppSizes.avatarLg,
    height: AppSizes.avatarLg,
    borderRadius: AppSizes.radiusMd,
  },
  imagePlaceholder: {
    backgroundColor: AppColors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  slotInfo: { flex: 1, marginLeft: AppSizes.md },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
});
