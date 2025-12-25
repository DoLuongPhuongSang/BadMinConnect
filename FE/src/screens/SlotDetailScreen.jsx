import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Linking,
} from "react-native";
import { useSelector } from "react-redux";
import { Typography } from "../components/ui/Typography";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import { AppColors, getTheme } from "../constants/theme";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import ImageViewing from "react-native-image-viewing";
import { useTranslation } from "react-i18next";
import { useCallback } from "react";

const nearbySlots = [
  {
    id: "1",
    title: "Cầu lông sáng Chủ nhật - Quận 10",
    location: "Quận 10, TP.HCM",
    time: "08:00 - 10:00",
    level: "Beginner",
    seats: "3 chỗ",
    price: "70,000đ",
  },
  {
    id: "2",
    title: "Đánh cầu tối thứ 5 - Gần bạn",
    location: "Quận 11, TP.HCM",
    time: "18:30 - 20:30",
    level: "Intermediate",
    seats: "1 chỗ",
    price: "75,000đ",
  },
];

const vipSlots = [
  {
    id: "v1",
    title: "Slot VIP - Sân Tân Bình Premium",
    location: "Quận Tân Bình, TP.HCM",
    time: "20:00 - 22:00",
    level: "Advanced",
    seats: "2 chỗ",
    price: "120,000đ",
  },
  {
    id: "v2",
    title: "VIP - Cầu lông cao cấp Phú Nhuận",
    location: "Quận Phú Nhuận, TP.HCM",
    time: "19:00 - 21:00",
    level: "Advanced",
    seats: "1 chỗ",
    price: "150,000đ",
  },
];

export default function SlotDetailScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { slotId } = route.params;
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  const API_URL = process.env.EXPO_PUBLIC_API_URL;

  const [slot, setSlot] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isViewerVisible, setIsViewerVisible] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    fetchSlotDetail();
  }, []);

  // Refetch slot data whenever screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchSlotDetail();
    }, [slotId])
  );

  const fetchSlotDetail = async () => {
    try {
      const res = await fetch(`${API_URL}/api/slots/${slotId}`);
      const data = await res.json();
      setSlot(data);
    } catch (err) {
      console.log("Fetch slot detail error:", err);
    } finally {
      setLoading(false);
    }
  };

  const openImageViewer = (index) => {
    setCurrentImageIndex(index);
    setIsViewerVisible(true);
  };

  const renderSlotItem = ({ item }) => (
    <TouchableOpacity style={[styles.cardItem, { backgroundColor: theme.card2Bg }]} activeOpacity={0.8}>
      <Image
        source={{ uri: "https://placehold.co/96x96" }}
        style={styles.itemImage}
      />
      <View style={styles.itemContent}>
        <Typography variant="heading3">{item.title}</Typography>
        <Typography variant="smallText" style={styles.mutedText}>
          {item.location}
        </Typography>
        <View style={styles.rowBetween}>
          <View style={styles.badge}>
            <Typography
              variant="smallText"
              style={{ color: AppColors.primary }}
            >
              {item.level}
            </Typography>
          </View>
          <Typography
            variant="regularText"
            style={{ color: AppColors.primary }}
          >
            {item.price}
          </Typography>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={AppColors.primary} />
      </View>
    );
  }

  if (!slot) {
    return <Typography>{t("slotDetail.notFound")}</Typography>;
  }

  const images =
    slot.images?.length > 0
      ? slot.images
      : slot.court?.images?.length > 0
      ? slot.court.images
      : ["https://placehold.co/381x125"];

  return (
    <View style={[styles.container, { backgroundColor: theme.cardBg }]}>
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
          {t("slotDetail.title")}
        </Typography>

        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: theme.card2Bg}]}>
          <Typography variant="heading2">{slot.title}</Typography>

          <View style={styles.rowBetweenTop}>
            <View style={styles.tagsRow}>
              <View style={styles.tagPrimary}>
                <Typography
                  variant="smallText"
                  style={{ color: AppColors.primary }}
                >
                  {slot.level || t("slotDetail.unknown")}
                </Typography>
              </View>
              <View style={styles.tagPlain}>
                <Typography variant="smallText" style={styles.mutedText}>
                  {slot.playType ? `${slot.playType}` : t("slotDetail.unknown")}
                </Typography>
              </View>
            </View>
          </View>

          <View style={styles.separator} />

          {/* --- Organizer --- */}
          <View style={styles.organizerRow}>
            <Image
              source={{
                uri: slot.organizer?.avatar || "https://placehold.co/48x48",
              }}
              style={styles.avatar}
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Typography variant="smallText">
                {t("slotDetail.labels.organizer")}
              </Typography>
              <Typography variant="heading4" style={{ color: theme.textprimary }}>
                {slot.organizer?.username || t("slotDetail.unknown")}
              </Typography>
              <Typography variant="smallText" style={styles.mutedText}>
                {slot.organizer?.phone || t("slotDetail.noPhone")}
              </Typography>
            </View>
            <TouchableOpacity style={styles.msgButton}>
              <Typography variant="smallText">
                {t("slotDetail.buttons.message")}
              </Typography>
            </TouchableOpacity>
          </View>

          <View style={styles.separator} />

          {/* --- Court Info + Images --- */}
          <View style={styles.infoBlock}>
            <View style={styles.rowIconTitle}>
              <View style={styles.iconPlaceholder} />
              <Typography variant="heading3" style={{ color: theme.textprimary1 }}>
                {t("slotDetail.labels.location")}
              </Typography>
            </View>

            <Typography variant="regularText" style={styles.mutedText}>
              {slot.court
                ? `${slot.court.name}, ${slot.court.address}`
                : slot.address || t("slotDetail.noLocation")}
            </Typography>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.imagePreviewWrap}
            >
              {images.map((img, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => openImageViewer(idx)}
                >
                  <Image source={{ uri: img }} style={styles.previewImage} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.separator} />

          {/* --- Time + Price --- */}
          <View style={styles.twoCols}>
            <View style={styles.col}>
              <Typography variant="heading3" style={{ color: theme.textprimary1 }}>
                {t("slotDetail.labels.time")}
              </Typography>
              <Typography variant="heading2">
                {new Date(slot.date).toLocaleDateString("vi-VN")}
              </Typography>
              <Typography variant="regularText" style={styles.mutedText}>
                {slot.startTime} - {slot.endTime}
              </Typography>
            </View>

            <View style={styles.col}>
              <Typography variant="heading3" style={{ color: theme.textprimary1 }}>
                {t("slotDetail.labels.price")}
              </Typography>
              <Typography variant="heading2">
                {slot.pricePerPerson.toLocaleString("vi-VN")}đ
                {t("slotDetail.perPerson")}
              </Typography>
            </View>
          </View>

          <View style={styles.separator} />

          {/* --- Description --- */}
          <View style={{ paddingVertical: 8 }}>
            <Typography variant="heading3" style={{ color: theme.textprimary1 }}>
              {t("slotDetail.labels.description")}
            </Typography>
            <Typography variant="regularText" style={styles.mutedText}>
              {slot.description?.trim() !== ""
                ? slot.description
                : t("slotDetail.noDescription")}
            </Typography>
          </View>
        </View>

        <View style={styles.section}>
          <Typography variant="heading2"            
           style={[
              { color: theme.textheading },
            ]}>
            {t("slotDetail.sections.nearbySlots")}
          </Typography>
          <FlatList
            data={nearbySlots}
            keyExtractor={(i) => i.id}
            renderItem={renderSlotItem}
            scrollEnabled={false}
          />
        </View>

        <View style={styles.section}>
          <Typography variant="heading2"           
            style={[
              { color: theme.textheading },
            ]}
          >
            {t("slotDetail.sections.vipSlots")}
          </Typography>
          <FlatList
            data={vipSlots}
            keyExtractor={(i) => i.id}
            renderItem={renderSlotItem}
            scrollEnabled={false}
          />
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={{ flex: 1, marginRight: 6 }}>
          <AppButton
            title={t("slotDetail.buttons.contact")}
            onPress={() => {
              const phoneNumber = slot.organizer?.phone;
              if (phoneNumber) {
                Linking.openURL(`tel:${phoneNumber}`);
              } else {
                alert(t("slotDetail.alerts.noPhone"));
              }
            }}
            variant="secondary"
            fullWidth
          />
        </View>
        <View style={{ flex: 1 }}>
          <AppButton
            title={t("slotDetail.buttons.register")}
            onPress={() => {
              navigation.navigate("PaymentScreen", { 
                slotId: slot._id,
                slot: slot,
                courtId: slot.court?._id
              });
            }}
            fullWidth
          />
        </View>
      </View>

      <ImageViewing
        images={images.map((uri) => ({ uri }))}
        imageIndex={currentImageIndex}
        visible={isViewerVisible}
        onRequestClose={() => setIsViewerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "transparent" },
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

  scroll: { padding: 16, paddingBottom: 120 },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: AppColors.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  rowBetweenTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tagsRow: { flexDirection: "row", gap: 8 },
  tagPrimary: {
    backgroundColor: "#F0FDFA",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagPlain: {
    backgroundColor: "transparent",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
  },
  separator: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.08)",
    marginVertical: 12,
  },
  organizerRow: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  msgButton: {
    backgroundColor: "#F8F9FA",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  infoBlock: { marginTop: 8 },
  rowIconTitle: { flexDirection: "row", alignItems: "center", gap: 8 },
  iconPlaceholder: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: AppColors.primary,
  },
  imagePreviewWrap: { marginTop: 12, borderRadius: 10, overflow: "hidden" },
  previewImage: { height: 180, width: 345, borderRadius: 10, marginRight: 8 },
  twoCols: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  col: { flex: 1, paddingRight: 8 },
  mutedText: { color: "#717182" },
  section: { marginBottom: 16 },
  cardItem: {
    flexDirection: "row",
    backgroundColor: AppColors.white,
    borderRadius: 14,
    padding: 12,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  itemImage: { width: 96, height: 96, borderRadius: 10 },
  itemContent: { flex: 1, marginLeft: 12 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  badge: {
    backgroundColor: "#F0FDFA",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.08)",
    flexDirection: "row",
  },
});