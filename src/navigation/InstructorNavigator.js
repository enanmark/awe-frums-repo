import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import InstructorDrawer from './InstructorDrawer';

const Stack = createNativeStackNavigator();

export default function InstructorNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="InstructorDrawer" component={InstructorDrawer} />

    </Stack.Navigator>
  );
}