import React, { useContext } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AuthProvider, AuthContext } from "./others/context/AuthContext";
import Login from "./screens/Login";
import Signup from "./screens/Signup";
import AdminNavigator from "./others/navigation/AdminNavigator";
import InstructorNavigator from "./others/navigation/InstructorNavigator";
import StudentNavigator from "./others/navigation/StudentNavigator";
import { ActivityIndicator, View } from "react-native";

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { accessToken, userRole, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {accessToken ? (
          userRole === "admin" ? (
            <Stack.Screen name="AdminNavigator" component={AdminNavigator} />
          ) : userRole === "instructor" ? (
            <Stack.Screen name="InstructorNavigator" component={InstructorNavigator} />
          ) : (
            <Stack.Screen name="StudentNavigator" component={StudentNavigator} />
          )
        ) : (
          <>
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Signup" component={Signup} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}