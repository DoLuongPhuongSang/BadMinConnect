import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useSelector } from "react-redux";
import BottomNavigator from "./BottomNavigator";
import AuthStackNavigator from "./AuthStackNavigator";
import PaymentScreen from "../screens/PaymentScreen";
import { AppColors, AppSizes, AppFonts } from "../constants/theme.js";
const Stack = createNativeStackNavigator();

export const AppStackNavigator = () => {
  const token = useSelector((state) => state.authReducer.token);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: {
            backgroundColor: "transparent",
          },
          contentStyle: { backgroundColor: "transparent" }, // THAY cardStyle
        }}
      >

        {token ? (
          <>
            <Stack.Screen name="BottomNavigator" component={BottomNavigator} />
            <Stack.Screen
              name="Payment"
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
          <Stack.Screen
            name="AuthStackNavigator"
            component={AuthStackNavigator}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
