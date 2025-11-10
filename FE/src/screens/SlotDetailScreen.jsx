import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppColors, AppSizes } from "../constants/theme";

const SlotDetailScreen = ({ navigation }) => {
  const nearbySlots = [
    {
      id: 1,
      title: "Cầu lông sáng Chủ nhật - Quận 10",
      location: "Quận 10, TP.HCM",
      time: "08:00 - 10:00",
      level: "Beginner",
      spots: "3 chỗ",
      price: "70,000đ",
      image: "https://placehold.co/96x96",
    },
    {
      id: 2,
      title: "Đánh cầu tối thứ 5 - Gần bạn",
      location: "Quận 11, TP.HCM",
      time: "18:30 - 20:30",
      level: "Intermediate",
      spots: "1 chỗ",
      price: "75,000đ",
      image: "https://placehold.co/96x96",
    },
  ];

  const vipSlots = [
    {
      id: 1,
      title: "Slot VIP - Sân Tân Bình Premium",
      location: "Quận Tân Bình, TP.HCM",
      time: "20:00 - 22:00",
      level: "Advanced",
      spots: "2 chỗ",
      price: "120,000đ",
      image: "https://placehold.co/96x96",
      isVip: true,
    },
    {
      id: 2,
      title: "VIP - Cầu lông cao cấp Phú Nhuận",
      location: "Quận Phú Nhuận, TP.HCM",
      time: "19:00 - 21:00",
      level: "Advanced",
      spots: "1 chỗ",
      price: "150,000đ",
      image: "https://placehold.co/96x96",
      isVip: true,
    },
  ];

  const SlotCard = ({ slot }) => (
    <TouchableOpacity style={styles.slotCard}>
      <Image source={{ uri: slot.image }} style={styles.slotImage} />
      {slot.isVip && (
        <View style={styles.vipBadge}>
          <Text style={styles.vipBadgeText}>VIP</Text>
        </View>
      )}
      <View style={styles.slotContent}>
        <View style={styles.slotInfo}>
          <Text style={styles.slotTitle} numberOfLines={1}>
            {slot.title}
          </Text>
          <View style={styles.slotDetail}>
            <Ionicons name="location-outline" size={14} color="#717182" />
            <Text style={styles.slotLocation}>{slot.location}</Text>
          </View>
          <View style={styles.slotDetail}>
            <Ionicons name="time-outline" size={14} color="#717182" />
            <Text style={styles.slotTime}>{slot.time}</Text>
          </View>
        </View>
        <View style={styles.slotFooter}>
          <View style={styles.slotMeta}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>{slot.level}</Text>
            </View>
            <View style={styles.spotsInfo}>
              <Ionicons name="people-outline" size={14} color="#717182" />
              <Text style={styles.spotsText}>{slot.spots}</Text>
            </View>
          </View>
          <Text style={styles.slotPrice}>{slot.price}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={20} color="#0A0A0A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết slot vãng lai</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Main Slot Details Card */}
        <View style={styles.mainCard}>
          {/* Title and Tags */}
          <View style={styles.titleSection}>
            <Text style={styles.mainTitle}>
              Slot cầu lông tối Thứ 7 – Quận 10
            </Text>
            <View style={styles.tagsContainer}>
              <View style={styles.tag}>
                <Text style={styles.tagText}>Intermediate</Text>
              </View>
              <View style={styles.tagOutline}>
                <Text style={styles.tagTextOutline}>Đánh đôi (Doubles)</Text>
              </View>
            </View>
          </View>

          {/* Organizer Section */}
          <View style={styles.organizerSection}>
            <View style={styles.organizerInfo}>
              <Image
                source={{ uri: "https://placehold.co/48x48" }}
                style={styles.organizerAvatar}
              />
              <View style={styles.organizerDetails}>
                <Text style={styles.organizerLabel}>Người tổ chức</Text>
                <Text style={styles.organizerName}>Nguyễn Minh Tuấn</Text>
                <View style={styles.phoneContainer}>
                  <Ionicons name="call-outline" size={14} color="#717182" />
                  <Text style={styles.phoneText}>0909 123 456</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity style={styles.messageButton}>
              <Ionicons name="chatbubble-outline" size={16} color="#0A0A0A" />
              <Text style={styles.messageText}>Nhắn tin</Text>
            </TouchableOpacity>
          </View>

          {/* Location Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="location-outline" size={20} color="#0D9488" />
              <Text style={styles.sectionTitle}>Địa điểm</Text>
            </View>
            <Text style={styles.locationText}>
              Sân Cầu Lông Phú Thọ, 123 Đường 3/2, Phường 12, Quận 10, TP.HCM
            </Text>
            <Image
              source={{ uri: "https://placehold.co/381x125" }}
              style={styles.mapImage}
            />
          </View>

          {/* Time Section */}
          <View style={styles.section}>
            <View style={styles.timeRow}>
              <View style={styles.timeItem}>
                <Ionicons name="calendar-outline" size={20} color="#0D9488" />
                <View>
                  <Text style={styles.sectionTitle}>Thời gian</Text>
                  <Text style={styles.timeText}>Thứ 7, 12/10/2025</Text>
                </View>
              </View>
              <View style={styles.timeItem}>
                <Ionicons name="time-outline" size={20} color="#0D9488" />
                <Text style={styles.timeText}>19:00 - 21:00</Text>
              </View>
            </View>
          </View>

          {/* Price and Spots */}
          <View style={styles.priceSection}>
            <View style={styles.priceItem}>
              <Ionicons name="cash-outline" size={20} color="#0D9488" />
              <View>
                <Text style={styles.priceLabel}>Giá</Text>
                <Text style={styles.priceText}>80,000đ/người</Text>
              </View>
            </View>
            <View style={styles.priceItem}>
              <Ionicons name="people-outline" size={20} color="#0D9488" />
              <View>
                <Text style={styles.priceLabel}>Còn lại</Text>
                <Text style={styles.priceText}>2/4 người</Text>
              </View>
            </View>
          </View>

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>Mô tả</Text>
            <Text style={styles.descriptionText}>
              Tìm 2 người chơi cùng vào tối thứ 7 tuần này. Sân đẹp, thoáng mát, có điều hòa. Trình độ trung bình, chơi vui vẻ không ganh đua. Ai muốn tham gia inbox mình nhé!
            </Text>
          </View>
        </View>

        {/* Nearby Slots Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeading}>🔹 Slot ở gần bạn</Text>
          <View style={styles.slotsList}>
            {nearbySlots.map((slot) => (
              <SlotCard key={slot.id} slot={slot} />
            ))}
          </View>
        </View>

        {/* VIP Slots Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeading}>⭐ Slot VIP nổi bật</Text>
          <View style={styles.slotsList}>
            {vipSlots.map((slot) => (
              <SlotCard key={slot.id} slot={slot} />
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity style={styles.contactButton}>
          <Text style={styles.contactButtonText}>Liên hệ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.joinButton}>
          <Text style={styles.joinButtonText}>Đăng ký tham gia</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default SlotDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: AppColors.white,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.10)",
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 24,
  },
  scrollView: {
    flex: 1,
  },
  mainCard: {
    backgroundColor: AppColors.white,
    margin: 16,
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  titleSection: {
    marginBottom: 16,
  },
  mainTitle: {
    fontSize: 16,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 24,
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: "row",
    gap: 8,
  },
  tag: {
    backgroundColor: "#F0FDFA",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0D9488",
    lineHeight: 16,
  },
  tagOutline: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.10)",
  },
  tagTextOutline: {
    fontSize: 12,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 16,
  },
  organizerSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.10)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.10)",
  },
  organizerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  organizerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  organizerDetails: {
    flex: 1,
  },
  organizerLabel: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 20,
  },
  organizerName: {
    fontSize: 16,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 24,
  },
  phoneContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  phoneText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    lineHeight: 20,
    marginLeft: 4,
  },
  messageButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.10)",
  },
  messageText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 20,
    marginLeft: 4,
  },
  section: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.10)",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 20,
    marginLeft: 8,
  },
  locationText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    lineHeight: 20,
  },
  mapImage: {
    width: "100%",
    height: 125,
    borderRadius: 10,
    marginTop: 8,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeText: {
    fontSize: 16,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 24,
    marginLeft: 8,
  },
  priceSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.10)",
  },
  priceItem: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  priceLabel: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    lineHeight: 20,
  },
  priceText: {
    fontSize: 16,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 24,
  },
  descriptionSection: {
    paddingVertical: 16,
  },
  descriptionText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    lineHeight: 22.75,
  },
  sectionContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionHeading: {
    fontSize: 16,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 24,
    marginBottom: 12,
  },
  slotsList: {
    gap: 8,
  },
  slotCard: {
    backgroundColor: AppColors.white,
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  slotImage: {
    width: 96,
    height: 96,
    borderRadius: 10,
  },
  vipBadge: {
    position: "absolute",
    top: 18,
    right: 18,
    backgroundColor: "#F0B100",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  vipBadgeText: {
    color: AppColors.white,
    fontSize: 12,
    fontFamily: "Arimo",
    fontWeight: "400",
  },
  slotContent: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },
  slotInfo: {
    flex: 1,
  },
  slotTitle: {
    fontSize: 16,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 24,
    marginBottom: 4,
  },
  slotDetail: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  slotLocation: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    lineHeight: 20,
    marginLeft: 4,
  },
  slotTime: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    lineHeight: 20,
    marginLeft: 4,
  },
  slotFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  slotMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  levelBadge: {
    backgroundColor: "#F0FDFA",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  levelText: {
    fontSize: 12,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0D9488",
    lineHeight: 16,
  },
  spotsInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  spotsText: {
    fontSize: 12,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#717182",
    lineHeight: 16,
    marginLeft: 4,
  },
  slotPrice: {
    fontSize: 16,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0D9488",
    lineHeight: 24,
  },
  bottomContainer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 17,
    backgroundColor: AppColors.white,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.10)",
  },
  contactButton: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.10)",
  },
  contactButtonText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: "#0A0A0A",
    lineHeight: 20,
  },
  joinButton: {
    flex: 1,
    backgroundColor: "#0D9488",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  joinButtonText: {
    fontSize: 14,
    fontFamily: "Arimo",
    fontWeight: "400",
    color: AppColors.white,
    lineHeight: 20,
  },
});