import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import StudentDrawer from './StudentDrawer';

const Stack = createNativeStackNavigator();

export default function StudentNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StudentDrawer" component={StudentDrawer} />

    </Stack.Navigator>
  );
}