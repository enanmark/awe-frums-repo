import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import StudentDrawer from "../navigation/StudentDrawer";
import StudentViewRoomDetail from "../../screens/studentScreens/StudentViewRoomDetail";

const Stack = createNativeStackNavigator();

export default function StudentNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StudentDrawer" component={StudentDrawer} />

      <Stack.Screen 
        name="StudentViewRoomDetail" 
        component={StudentViewRoomDetail} 
        options={{ headerShown: true, title: "Room Detail" }}
      />
    </Stack.Navigator>
  );
}