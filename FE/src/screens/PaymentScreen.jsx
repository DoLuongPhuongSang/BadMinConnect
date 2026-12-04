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
import bookingService from "../services/bookingService";
import {
  AppColors,
  AppSizes,
  AppFonts,
  COURT_PRICING,
  getTheme,
} from "../constants/theme.js";
import { useTranslation } from "react-i18next";
import { styles as authStyles } from "../styles/authStyles";

const PaymentScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const route = useRoute();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);
  const [paymentMethod, setPaymentMethod] = useState("momo");
  const [bookingTime, setBookingTime] = useState(null);
  const [loading, setLoading] = useState(false);
  const [courtInfo, setCourtInfo] = useState(null);
  const [slotData, setSlotData] = useState(null);
  const [quantity, setQuantity] = useState(1);

  // Get params from navigation
  useEffect(() => {
    if (route.params) {
      const { courtId, slotId, court, slot } = route.params;
      if (court) {
        setCourtInfo(court);
      } else if (slot) {
        // If slot is passed, extract court info or use slot info directly
        setCourtInfo(slot.court || {
          name: slot.title,
          images: slot.images,
          address: slot.address,
          _id: slot._id
        });
        setSlotData(slot);
        
        // Auto-populate booking time from slot data
        if (slot.startTime && slot.endTime && slot.date) {
          const slotDate = new Date(slot.date);
          
          // Parse start time (format: "HH:mm")
          const [startHour, startMin] = slot.startTime.split(':').map(Number);
          const startTimeObj = new Date(slotDate);
          startTimeObj.setHours(startHour, startMin, 0, 0);
          
          // Parse end time (format: "HH:mm")
          const [endHour, endMin] = slot.endTime.split(':').map(Number);
          const endTimeObj = new Date(slotDate);
          endTimeObj.setHours(endHour, endMin, 0, 0);
          
          setBookingTime({
            date: slotDate,
            startTime: startTimeObj,
            endTime: endTimeObj,
          });
        }
      }
    }
  }, [route.params]);

  // Tính toán tự động tổng tiền
  const bookingDetails = useMemo(() => {
    if (!bookingTime || !slotData || quantity < 1) return null;

    const { startTime, endTime } = bookingTime;
    const durationMs = endTime - startTime;
    const durationHours = durationMs / (1000 * 60 * 60);
    
    // Use pricePerPerson from slot data
    const pricePerPerson = slotData.pricePerPerson || COURT_PRICING.hourlyRate;
    const totalAmount = pricePerPerson * quantity;

    return {
      duration: durationHours,
      totalAmount,
      pricePerPerson,
      quantity,
      formattedDuration: `${Math.floor(durationHours)} ${t(
        "payment.time.hours"
      )} ${((durationHours % 1) * 60).toFixed(0)} ${t("payment.time.minutes")}`,
    };
  }, [bookingTime, slotData, quantity]);

  const formatCurrency = (amount) => {
    return (
      new Intl.NumberFormat("vi-VN").format(amount) + COURT_PRICING.currency
    );
  };

  const handleConfirmPayment = async () => {
    if (!bookingTime) {
      Alert.alert(
        t("payment.alerts.missingInfo.title"),
        t("payment.alerts.missingInfo.message"),
        [{ text: t("payment.alerts.missingInfo.button") }]
      );
      return;
    }

    // Validate required params
    const { courtId, slotId } = route.params || {};
    if (!courtId && !slotId) {
      Alert.alert(
        t("payment.alerts.missingCourtSlot.title"),
        t("payment.alerts.missingCourtSlot.message"),
        [{ text: t("payment.alerts.missingCourtSlot.button") }]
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
        paymentMethod:
          paymentMethod === "momo"
            ? "momo"
            : paymentMethod === "zalopay"
            ? "zalopay"
            : "cash",
      };

      // Create booking (payment will be processed automatically if online payment)
      const result = await bookingService.createBooking(bookingData);

      setLoading(false);

      if (result.success) {
        const booking = result.data.booking || result.data;
        const paymentMethodText =
          paymentMethod === "momo"
            ? t("payment.paymentMethods.momo")
            : paymentMethod === "zalopay"
            ? t("payment.paymentMethods.zalopay")
            : t("payment.paymentMethods.cash");

        const isPaid = booking.paymentStatus === "paid";
        const isPending = booking.paymentStatus === "pending";

        Alert.alert(
          isPaid
            ? t("payment.alerts.success.title")
            : isPending
            ? t("payment.alerts.success.pending")
            : t("payment.alerts.success.title"),
          `${t("payment.alerts.success.courtLabel")} ${
            courtInfo?.name || t("payment.defaultCourtName")
          }\n\n${t(
            "payment.alerts.success.dateLabel"
          )} ${bookingTime.date.toLocaleDateString("vi-VN")}\n\n${t(
            "payment.alerts.success.timeLabel"
          )} ${bookingTime.startTime.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          })} - ${bookingTime.endTime.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          })}\n\n${t("payment.alerts.success.durationLabel")} ${
            bookingDetails.formattedDuration
          }\n\n${t("payment.alerts.success.totalLabel")} ${formatCurrency(
            bookingDetails.totalAmount
          )}\n\n${t(
            "payment.alerts.success.methodLabel"
          )} ${paymentMethodText}\n\n${t(
            "payment.alerts.success.statusLabel"
          )} ${
            isPaid
              ? t("payment.alerts.success.paid")
              : isPending
              ? t("payment.alerts.success.pendingStatus")
              : t("payment.alerts.success.confirmed")
          }`,
          [
            {
              text: t("payment.alerts.success.viewDetails"),
              onPress: () => {
                // Navigate back to SlotListScreen to refresh slot data
                navigation.navigate("SlotListScreen");
              },
            },
            {
              text: t("payment.alerts.success.close"),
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
          t("payment.alerts.error.title"),
          result.error || t("payment.alerts.error.message"),
          [
            {
              text: t("payment.alerts.error.retry"),
              onPress: () => {},
            },
            {
              text: t("payment.alerts.error.close"),
              style: "cancel",
            },
          ]
        );
      }
    } catch (error) {
      setLoading(false);
      console.error("Payment error:", error);
      Alert.alert(
        t("payment.alerts.error.title"),
        t("payment.alerts.error.genericMessage"),
        [{ text: t("common.ok") }]
      );
    }
  };

  return (
    <ImageBackground
      source={theme.backgroundImage1}
      style={authStyles.background}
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
            <Text style={styles.title}>{t("payment.title")}</Text>
            <Text style={styles.subtitle}>{t("payment.subtitle")}</Text>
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
                  <Text style={styles.label}>
                    {t("payment.labels.courtName")}
                  </Text>
                  <Text style={styles.value}>
                    {courtInfo?.name || t("payment.defaultCourtName")}
                  </Text>
                </View>
              </View>

              {/* Time Display */}
              {bookingTime && (
                <View style={[styles.infoRow, { marginTop: AppSizes.lg }]}>
                  <Ionicons
                    name="time-outline"
                    size={20}
                    color={AppColors.primary}
                  />
                  <View style={styles.infoContent}>
                    <Text style={styles.label}>{t("payment.labels.time")}</Text>
                    <View style={styles.timeDisplay}>
                      <Text style={styles.selectedTimeText}>
                        {bookingTime.date.toLocaleDateString("vi-VN")}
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
                          {t("payment.labels.duration")}{" "}
                          {bookingDetails.formattedDuration}
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              )}

              {/* Pricing */}
              <View style={styles.pricingSection}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>
                    {t("payment.labels.unitPrice")}
                  </Text>
                  <Text style={styles.priceValue}>
                    {bookingDetails
                      ? formatCurrency(bookingDetails.pricePerPerson)
                      : formatCurrency(slotData?.pricePerPerson || 0)}{" "}
                    {t("payment.labels.perPerson")}
                  </Text>
                </View>

                {bookingDetails && (
                  <>
                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>
                        {t("payment.labels.quantity") || "Số lượng"}
                      </Text>
                      <View style={styles.quantityContainer}>
                        <TouchableOpacity
                          onPress={() => setQuantity(Math.max(1, quantity - 1))}
                        >
                          <Text style={styles.quantityButtonText}>−</Text>
                        </TouchableOpacity>
                        <Text style={styles.quantityValue}>{quantity}</Text>
                        <TouchableOpacity
                          onPress={() => setQuantity(quantity + 1)}
                        >
                          <Text style={styles.quantityButtonText}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.priceRow}>
                      <Text style={styles.totalLabel}>
                        {t("payment.labels.total")}
                      </Text>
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
              <Text style={styles.sectionTitle}>
                {t("payment.paymentMethods.title")}
              </Text>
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
                    <Text style={styles.radioLabel}>
                      {t("payment.paymentMethods.momo")}
                    </Text>
                  </View>
                </View>

                <View style={styles.radioItem}>
                  <RadioButton.Android
                    value="zalopay"
                    color={AppColors.primary}
                  />
                  <View style={styles.radioContent}>
                    <MaterialCommunityIcons
                      name="wallet"
                      size={24}
                      color={AppColors.primary}
                    />
                    <Text style={styles.radioLabel}>
                      {t("payment.paymentMethods.zalopay")}
                    </Text>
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
                    <Text style={styles.radioLabel}>
                      {t("payment.paymentMethods.cash")}
                    </Text>
                  </View>
                </View>
              </RadioButton.Group>
            </View>

            {/* Confirm Button */}
            <TouchableOpacity
              style={[
                styles.button,
                (!bookingTime || loading) && styles.buttonDisabled,
              ]}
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
                  ? t("payment.buttons.processing")
                  : bookingDetails
                  ? `${t("payment.buttons.pay")} ${formatCurrency(
                      bookingDetails.totalAmount
                    )}`
                  : t("payment.buttons.confirm")}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default PaymentScreen;

const styles = StyleSheet.create({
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

  // Time Display
  timeDisplay: {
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

  // Quantity Selector
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: AppSizes.md,
  },
  quantityButton: {
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityButtonText: {
    fontSize: 18,
    color: AppColors.primary,
    fontWeight: AppFonts.bold,
  },
  quantityValue: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    minWidth: 25,
    textAlign: "center",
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