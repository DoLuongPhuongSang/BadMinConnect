import React, { useState, useMemo, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ImageBackground,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSelector } from "react-redux";
import { SafeAreaView } from "react-native-safe-area-context";
import { RadioButton } from "react-native-paper";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRoute } from "@react-navigation/native";
import BookingTimePicker from "../components/BookingTimePicker";
import bookingService from "../services/bookingService";
import {
  AppColors,
  AppSizes,
  AppFonts,
  COURT_PRICING,
  getTheme,
} from "../constants/theme.js";

const PaymentScreen = ({ navigation }) => {
  const route = useRoute();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);
  const [paymentMethod, setPaymentMethod] = useState("momo");
  const [pickerVisible, setPickerVisible] = useState(false);
  const [bookingTime, setBookingTime] = useState(null);
  const [loading, setLoading] = useState(false);
  const [courtInfo, setCourtInfo] = useState(null);

  // Get params from navigation
  useEffect(() => {
    if (route.params) {
      const { courtId, slotId, court } = route.params;
      if (court) {
        setCourtInfo(court);
      }
    }
  }, [route.params]);

  // Tính toán tự động số giờ và tổng tiền
  const bookingDetails = useMemo(() => {
    if (!bookingTime) return null;

    const { startTime, endTime } = bookingTime;
    const durationMs = endTime - startTime;
    const durationHours = durationMs / (1000 * 60 * 60);
    const totalAmount = Math.ceil(durationHours) * COURT_PRICING.hourlyRate;

    return {
      duration: durationHours,
      totalAmount,
      formattedDuration: `${Math.floor(durationHours)} giờ ${(
        (durationHours % 1) *
        60
      ).toFixed(0)} phút`,
    };
  }, [bookingTime]);

  const formatCurrency = (amount) => {
    return (
      new Intl.NumberFormat("vi-VN").format(amount) + COURT_PRICING.currency
    );
  };

  const handleConfirmPayment = async () => {
    if (!bookingTime) {
      Alert.alert(
        "Thiếu thông tin",
        "Vui lòng chọn ngày và giờ đặt sân trước khi thanh toán!",
        [{ text: "OK" }]
      );
      return;
    }

    // Validate required params
    const { courtId, slotId } = route.params || {};
    if (!courtId && !slotId) {
      Alert.alert(
        "Lỗi",
        "Thiếu thông tin sân hoặc slot. Vui lòng thử lại.",
        [{ text: "OK" }]
      );
      return;
    }

    setLoading(true);

    try {
      // Prepare booking data
      const bookingData = {
        slotId: slotId || null,
        courtId: courtId || null,
        bookingDate: bookingTime.date.toISOString(),
        startTime: bookingTime.startTime.toTimeString().slice(0, 5), // HH:mm format
        endTime: bookingTime.endTime.toTimeString().slice(0, 5), // HH:mm format
        duration: bookingDetails.duration,
        totalPrice: bookingDetails.totalAmount,
        paymentMethod: paymentMethod === "momo" ? "momo" : paymentMethod === "zalopay" ? "zalopay" : "cash",
      };

      // Create booking (payment will be processed automatically if online payment)
      const result = await bookingService.createBooking(bookingData);

      setLoading(false);

      if (result.success) {
        const booking = result.data.booking || result.data;
        const paymentMethodText =
          paymentMethod === "momo"
            ? "Ví Momo"
            : paymentMethod === "zalopay"
            ? "ZaloPay"
            : "Thanh toán tại sân";

        const isPaid = booking.paymentStatus === "paid";
        const isPending = booking.paymentStatus === "pending";

        Alert.alert(
          isPaid ? "✅ Đặt sân thành công!" : isPending ? "⏳ Đặt sân đang chờ thanh toán" : "✅ Đặt sân thành công!",
          `Sân: ${courtInfo?.name || "Sân cầu lông"}\n\nNgày: ${bookingTime.date.toLocaleDateString(
            "vi-VN"
          )}\n\nThời gian: ${bookingTime.startTime.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          })} - ${bookingTime.endTime.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          })}\n\nThời lượng: ${
            bookingDetails.formattedDuration
          }\n\nTổng tiền: ${formatCurrency(
            bookingDetails.totalAmount
          )}\n\nPhương thức: ${paymentMethodText}\n\nTrạng thái: ${
            isPaid ? "Đã thanh toán" : isPending ? "Chờ thanh toán" : "Đã xác nhận"
          }`,
          [
            {
              text: "Xem chi tiết",
              onPress: () => {
                navigation.navigate("HomeScreen");
              },
            },
            {
              text: "Đóng",
              style: "cancel",
              onPress: () => {
                navigation.goBack();
              },
            },
          ]
        );
      } else {
        // Handle error
        Alert.alert(
          "Lỗi",
          result.error || "Có lỗi xảy ra khi tạo booking. Vui lòng thử lại.",
          [
            {
              text: "Thử lại",
              onPress: () => {},
            },
            {
              text: "Đóng",
              style: "cancel",
            },
          ]
        );
      }
    } catch (error) {
      setLoading(false);
      console.error("Payment error:", error);
      Alert.alert(
        "Lỗi",
        "Có lỗi xảy ra. Vui lòng thử lại.",
        [{ text: "OK" }]
      );
    }
  };

  return (
    <ImageBackground
      source={require("../images/background.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.headerSection}>
            <Ionicons
              name="calendar-outline"
              size={32}
              color={AppColors.primary}
            />
            <Text style={styles.title}>Xác nhận đặt sân</Text>
            <Text style={styles.subtitle}>
              Vui lòng kiểm tra thông tin trước khi thanh toán
            </Text>
          </View>

          <View style={styles.card}>
            {/* Court Image */}
            <Image
              source={
                courtInfo?.images?.[0]
                  ? { uri: courtInfo.images[0] }
                  : require("../images/img-1.png")
              }
              style={styles.image}
            />

            {/* Court Info */}
            <View style={styles.infoSection}>
              <View style={styles.infoRow}>
                <MaterialCommunityIcons
                  name="badminton"
                  size={20}
                  color={AppColors.primary}
                />
                <View style={styles.infoContent}>
                  <Text style={styles.label}>Tên sân:</Text>
                  <Text style={styles.value}>
                    {courtInfo?.name || "Sân cầu lông"}
                  </Text>
                </View>
              </View>

              {/* Time Selection */}
              <View style={[styles.infoRow, { marginTop: AppSizes.lg }]}>
                <Ionicons
                  name="time-outline"
                  size={20}
                  color={AppColors.primary}
                />
                <View style={styles.infoContent}>
                  <Text style={styles.label}>Thời gian:</Text>
                  <TouchableOpacity
                    style={styles.timeButton}
                    onPress={() => setPickerVisible(true)}
                    activeOpacity={0.7}
                  >
                    {bookingTime ? (
                      <View style={styles.selectedTimeContainer}>
                        <Text style={styles.selectedTimeText}>
                          📅 {bookingTime.date.toLocaleDateString("vi-VN")}
                        </Text>
                        <Text style={styles.selectedTimeText}>
                          ⏰{" "}
                          {bookingTime.startTime.toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          -{" "}
                          {bookingTime.endTime.toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Text>
                        {bookingDetails && (
                          <Text style={styles.durationText}>
                            Thời lượng: {bookingDetails.formattedDuration}
                          </Text>
                        )}
                      </View>
                    ) : (
                      <View style={styles.placeholderContainer}>
                        <Ionicons
                          name="add-circle-outline"
                          size={20}
                          color={AppColors.primary}
                        />
                        <Text style={styles.timePlaceholder}>
                          Nhấn để chọn ngày & giờ
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Pricing */}
              <View style={styles.pricingSection}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Đơn giá:</Text>
                  <Text style={styles.priceValue}>
                    {formatCurrency(COURT_PRICING.hourlyRate)} / giờ
                  </Text>
                </View>

                {bookingDetails && (
                  <>
                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>Thời lượng:</Text>
                      <Text style={styles.priceValue}>
                        {bookingDetails.formattedDuration}
                      </Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.priceRow}>
                      <Text style={styles.totalLabel}>Tổng cộng:</Text>
                      <Text style={styles.totalValue}>
                        {formatCurrency(bookingDetails.totalAmount)}
                      </Text>
                    </View>
                  </>
                )}
              </View>
            </View>

            {/* Payment Method */}
            <View style={styles.paymentSection}>
              <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
              <RadioButton.Group
                onValueChange={setPaymentMethod}
                value={paymentMethod}
              >
                <View style={styles.radioItem}>
                  <RadioButton.Android value="momo" color={AppColors.primary} />
                  <View style={styles.radioContent}>
                    <MaterialCommunityIcons
                      name="wallet"
                      size={24}
                      color={AppColors.primary}
                    />
                    <Text style={styles.radioLabel}>Ví Momo</Text>
                  </View>
                </View>

                <View style={styles.radioItem}>
                  <RadioButton.Android value="zalopay" color={AppColors.primary} />
                  <View style={styles.radioContent}>
                    <MaterialCommunityIcons
                      name="wallet"
                      size={24}
                      color={AppColors.primary}
                    />
                    <Text style={styles.radioLabel}>ZaloPay</Text>
                  </View>
                </View>

                <View style={styles.radioItem}>
                  <RadioButton.Android value="cash" color={AppColors.primary} />
                  <View style={styles.radioContent}>
                    <MaterialCommunityIcons
                      name="cash"
                      size={24}
                      color={AppColors.primary}
                    />
                    <Text style={styles.radioLabel}>Thanh toán tại sân</Text>
                  </View>
                </View>
              </RadioButton.Group>
            </View>

            {/* Confirm Button */}
            <TouchableOpacity
              style={[styles.button, (!bookingTime || loading) && styles.buttonDisabled]}
              onPress={handleConfirmPayment}
              disabled={!bookingTime || loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color={AppColors.white} size="small" />
              ) : (
                <MaterialCommunityIcons
                  name="check-circle"
                  size={22}
                  color={AppColors.white}
                />
              )}
              <Text style={styles.buttonText}>
                {loading
                  ? "Đang xử lý..."
                  : bookingDetails
                  ? `Thanh toán ${formatCurrency(bookingDetails.totalAmount)}`
                  : "Xác nhận thanh toán"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Time Picker Modal */}
        <BookingTimePicker
          visible={pickerVisible}
          onClose={() => setPickerVisible(false)}
          onConfirm={(data) => {
            setBookingTime(data);
          }}
        />
      </SafeAreaView>
    </ImageBackground>
  );
};

export default PaymentScreen;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: AppSizes.lg,
    paddingTop: AppSizes.xl,
    paddingBottom: 40,
  },

  // Header
  headerSection: {
    alignItems: "center",
    marginBottom: AppSizes.xl,
  },
  title: {
    fontSize: AppFonts.huge,
    fontWeight: AppFonts.bold,
    color: AppColors.primary,
    marginTop: AppSizes.sm,
    marginBottom: AppSizes.xs,
  },
  subtitle: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    textAlign: "center",
  },

  // Card
  card: {
    backgroundColor: AppColors.white,
    borderRadius: AppSizes.radiusLg,
    padding: AppSizes.lg,
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: AppSizes.radiusMd,
    marginBottom: AppSizes.lg,
    resizeMode: "cover",
  },

  // Info Section
  infoSection: {
    marginBottom: AppSizes.lg,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  infoContent: {
    flex: 1,
    marginLeft: AppSizes.md,
  },
  label: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginBottom: 2,
  },
  value: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
  },

  // Time Selection
  timeButton: {
    borderWidth: 1.5,
    borderColor: AppColors.primary,
    borderRadius: AppSizes.radiusMd,
    padding: AppSizes.md,
    marginTop: AppSizes.xs,
    backgroundColor: AppColors.accent + "40",
  },
  selectedTimeContainer: {
    gap: 4,
  },
  selectedTimeText: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    fontWeight: AppFonts.medium,
  },
  durationText: {
    fontSize: AppFonts.sm,
    color: AppColors.primary,
    fontWeight: AppFonts.semiBold,
    marginTop: 4,
  },
  placeholderContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: AppSizes.sm,
  },
  timePlaceholder: {
    color: AppColors.primary,
    fontSize: AppFonts.md,
    fontWeight: AppFonts.medium,
  },

  // Pricing
  pricingSection: {
    marginTop: AppSizes.xl,
    backgroundColor: AppColors.gray100,
    borderRadius: AppSizes.radiusMd,
    padding: AppSizes.lg,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: AppSizes.sm,
  },
  priceLabel: {
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  priceValue: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: AppColors.border,
    marginVertical: AppSizes.md,
  },
  totalLabel: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
  },
  totalValue: {
    fontSize: AppFonts.xl,
    fontWeight: AppFonts.bold,
    color: AppColors.primary,
  },

  // Payment Section
  paymentSection: {
    marginTop: AppSizes.xl,
    marginBottom: AppSizes.lg,
  },
  sectionTitle: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.md,
  },
  radioItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: AppSizes.sm,
  },
  radioContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: AppSizes.md,
  },
  radioLabel: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
  },

  // Button
  button: {
    backgroundColor: AppColors.primary,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: AppSizes.lg,
    borderRadius: AppSizes.radiusMd,
    gap: AppSizes.sm,
  },
  buttonDisabled: {
    backgroundColor: AppColors.gray400,
  },
  buttonText: {
    color: AppColors.white,
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
  },
});
