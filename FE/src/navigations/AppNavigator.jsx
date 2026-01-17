import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useSelector } from "react-redux";
import BottomNavigator from "./BottomNavigator";
import AuthStackNavigator from "./AuthStackNavigator";

// Các màn hình chính
import HomeScreen from "../screens/HomeScreen";
import ChatScreen from "../screens/ChatScreen";
import PaymentScreen from "../screens/PaymentScreen";
import ProfileScreen from "../screens/ProfileScreen";
import EditProfileScreen from "../screens/EditProfileScreen";
import ChangePasswordScreen from "../screens/ChangePasswordScreen";
import SearchScreen from "../screens/SearchScreen";
import PostSlotScreen from "../screens/PostSlotScreen";
import PlayerListScreen from "../screens/PlayerListScreen";
import ChatDetail from "../components/ChatDetail";
import NotificationsScreen from "../screens/NotificationsScreen";
import SlotDetailScreen from "../screens/SlotDetailScreen";
import CourtListScreen from "../screens/CourtListScreen";
import CourtDetailScreen from "../screens/CourtDetailScreen";
import GroupListScreen from "../screens/GroupListScreen";
import SlotListScreen from "../screens/SlotListScreen";
import { AppColors, AppSizes } from "../constants/theme";
import CreateGroupScreen from "../screens/CreateGroupScreen";
import GroupMembersScreen from "../screens/GroupMembersScreen";
import GroupSettingsScreen from "../screens/GroupSettingsScreen";
import AchievementsScreen from "../screens/AchievementsScreen";
import ScoreTrackingScreen from "../screens/ScoreTrackingScreen";
import TournamentListScreen from "../screens/TournamentListScreen";
import ActivityFeedScreen from "../screens/ActivityFeedScreen";

const Stack = createNativeStackNavigator();

export const AppStackNavigator = () => {
  const token = useSelector((state) => state.auth.token);
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "transparent" },
        }}
      >
        {token ? (
          <>
            {/* Trang chính sau khi đăng nhập */}
            <Stack.Screen name="BottomNavigator" component={BottomNavigator} />

            {/* Các màn hình riêng lẻ */}
            <Stack.Screen name="HomeScreen" component={HomeScreen} />
            <Stack.Screen name="ChatScreen" component={ChatScreen} />
            <Stack.Screen
              name="PlayerListScreen"
              component={PlayerListScreen}
            />
            <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
            <Stack.Screen
              name="EditProfileScreen"
              component={EditProfileScreen}
            />
            <Stack.Screen
              name="ChangePasswordScreen"
              component={ChangePasswordScreen}
            />
            <Stack.Screen name="SearchScreen" component={SearchScreen} />
            <Stack.Screen name="PostSlotScreen" component={PostSlotScreen} />
            <Stack.Screen name="ChatDetail" component={ChatDetail} />
            <Stack.Screen
              name="NotificationsScreen"
              component={NotificationsScreen}
            />

            <Stack.Screen name="SlotListScreen" component={SlotListScreen} />

            <Stack.Screen
              name="SlotDetailScreen"
              component={SlotDetailScreen}
            />
            <Stack.Screen name="CourtList" component={CourtListScreen} />
            <Stack.Screen name="CourtDetail" component={CourtDetailScreen} />
            <Stack.Screen name="GroupList" component={GroupListScreen} />
            <Stack.Screen name="GroupListScreen" component={GroupListScreen} />
            <Stack.Screen
              name="CreateGroupScreen"
              component={CreateGroupScreen}
            />
            <Stack.Screen
              name="GroupMembersScreen"
              component={GroupMembersScreen}
            />
            <Stack.Screen
              name="GroupSettingsScreen"
              component={GroupSettingsScreen}
            />
            <Stack.Screen
              name="AchievementsScreen"
              component={AchievementsScreen}
            />
            <Stack.Screen
              name="ScoreTrackingScreen"
              component={ScoreTrackingScreen}
            />
            <Stack.Screen
              name="TournamentListScreen"
              component={TournamentListScreen}
            />
            <Stack.Screen
              name="ActivityFeedScreen"
              component={ActivityFeedScreen}
            />

            {/* Màn hình có header riêng */}
            <Stack.Screen
              name="PaymentScreen"
              component={PaymentScreen}
              options={{
                title: "Thanh toán",
                headerShown: true,
                headerStyle: { backgroundColor: AppColors.primary },
                headerTitleStyle: {
                  color: AppColors.white,
                  fontSize: AppSizes.fontLarge,
                },
                headerTintColor: AppColors.white,
              }}
            />
          </>
        ) : (
          // Chưa đăng nhập → vào stack đăng nhập
          <Stack.Screen
            name="AuthStackNavigator"
            component={AuthStackNavigator}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
