import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, AuthContext } from './others/context/AuthContext';
import Login from './screens/Login';
import Signup from './screens/Signup';
import AdminNavigator from './others/navigation/AdminNavigator';
import FacultyNavigator from './others/navigation/FacultyNavigator';
import StudentNavigator from './others/navigation/StudentNavigator';
import { ActivityIndicator, View } from 'react-native';
import { jwtDecode } from "jwt-decode";
 
const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { accessToken, loading } = useContext(AuthContext);

  let role = null;
  if (accessToken) {
    try {
      const decoded = jwtDecode(accessToken);
      role = decoded.user_role;
      console.log(role);
    } catch (err) {
      console.error("JWT decode error:", err);
    }
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {accessToken ? (
          role === 'admin' ? (
            <Stack.Screen name="AdminNavigator" component={AdminNavigator} />
          ): role === 'faculty' ? (
            <Stack.Screen name="FacultyNavigator" component={FacultyNavigator} />
          ) : role === 'student' ? (
            <Stack.Screen name="StudentNavigator" component={StudentNavigator} />
          ):(
            <Stack.Screen name="Login" component={Login} />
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
//See logs: https://expo.dev/accounts/shernan/projects/frontend/builds/e3897e6c-7c25-4455-9393-0ef1bc3d6c78
//🤖 Android app:
//https://expo.dev/artifacts/eas/u6D9vKsF6X49QiuEQ4aA3C.aab