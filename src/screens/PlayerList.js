import React from "react";
import { StyleSheet, FlatList, View, Image, TouchableOpacity, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { conversations } from "../data/conversations"; // dữ liệu mẫu
import { Typography } from "../components/ui/Typography";
import { AppSizes, AppColors } from "../constants/theme";

const PlayerItem = ({ item, onPress, navigation }) => (
  <View style={styles.playerItem}>
    {/* Phần thông tin chính */}
    <TouchableOpacity 
      onPress={() => onPress(item)} 
      style={{ flexDirection: "row", flex: 1, alignItems: "center" }}
    >
      <Image source={item.avatar} style={styles.avatar} />
      <View style={styles.playerInfo}>
        <Typography variant="heading3" style={styles.name}>{item.name}</Typography>
        <Typography variant="placeholder" style={styles.area}>
          {item.area || "Không xác định"}
        </Typography>
        <View style={styles.levelRatingRow}>
          <Typography variant="mediumText" style={styles.level}>
            {item.level || "Chưa xếp loại"}
          </Typography>
          <Typography variant="smallText" style={styles.rating}>
            {item.rating != null ? `⭐ ${item.rating.toString()}` : "Chưa đánh giá"}
          </Typography>
        </View>
      </View>
    </TouchableOpacity>

    {/* Icon Call & Chat */}
    <View style={styles.actionIcons}>
      <TouchableOpacity 
        onPress={() => item.phone && Linking.openURL(`tel:${item.phone}`)}
      >
        <Ionicons name="call" size={AppSizes.iconLg} color={AppColors.primary} />
      </TouchableOpacity>
      <TouchableOpacity 
        onPress={() => navigation.navigate("ChatDetail", { playerId: item.id })}
        style={{ marginLeft: AppSizes.sm }}
      >
        <Ionicons name="chatbubble" size={AppSizes.iconLg} color={AppColors.primary} />
      </TouchableOpacity>
    </View>
  </View>
);

const PlayerList = ({ navigation }) => {
  const handlePlayerPress = (player) => console.log("Player pressed:", player);
  const handleBackPress = () => {
    if (navigation) navigation.goBack();
    else console.log("Back pressed");
  };

  return (
    <View style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress}>
          <Ionicons name="chevron-back" size={AppSizes.iconMd} color={AppColors.text} />
        </TouchableOpacity>
        <Typography variant="heading2" style={styles.headerTitle}>
          Danh sách người chơi
        </Typography>
        <View style={{ width: AppSizes.iconMd }} />
      </View>

      {/* Danh sách người chơi */}
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PlayerItem item={item} onPress={handlePlayerPress} navigation={navigation} />
        )}
        contentContainerStyle={styles.container}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: AppColors.backgroundWhite },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray300,
  },
  headerTitle: { 
    flex: 1,     
    textAlign: "center",
    marginLeft: AppSizes.sm,
  },
  container: { paddingVertical: AppSizes.md },
  playerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: AppSizes.lg,
    paddingVertical: AppSizes.md,
    marginHorizontal: AppSizes.lg,
    marginVertical: AppSizes.sm,
    borderRadius: AppSizes.radiusFull,
    backgroundColor: "rgba(255,255,255,0.7)",
    borderWidth: 0.1,
    borderColor: AppColors.black,
    justifyContent: "space-between",
  },
  avatar: { 
    width: AppSizes.avatarLg, 
    height: AppSizes.avatarLg, 
    borderRadius: AppSizes.radiusFull / 2, 
  },
  playerInfo: { flex: 1, marginLeft: AppSizes.md },
  name: {},
  area: { color: AppColors.textSecondary },
  level: { color: AppColors.textSecondary },
  levelRatingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: AppSizes.sm,
  },
  rating: { color: AppColors.textSecondary },
  actionIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
});

export default PlayerList;
