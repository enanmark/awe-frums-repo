import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import FacultyDrawer from "../navigation/FacultyDrawer";
import FacultyViewRoomDetail from "../../screens/facultyScreens/FacultyViewRoomDetail";

const Stack = createNativeStackNavigator();

export default function FacultyNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="FacultyDrawer" component={FacultyDrawer} />
      
      <Stack.Screen 
        name="FacultyViewRoomDetail" 
        component={FacultyViewRoomDetail} 
        options={{ headerShown: true, title: "Room Detail" }}
      />
    </Stack.Navigator>
  );
}
