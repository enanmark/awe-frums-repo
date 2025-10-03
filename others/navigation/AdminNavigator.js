// src/navigation/AdminNavigator.js
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AdminDrawer from "../navigation/AdminDrawer";
import AdminManageUserDetail from "../../screens/adminScreens/AdminManageUserDetail";
import AdminManageRoomDetail from "../../screens/adminScreens/AdminManageRoomDetail";
import AdminManageSemesterAndSchoolYear from "../../screens/adminScreens/AdminManageSemesterAndSchoolYear";
import AdminManageRoomSchedule from "../../screens/adminScreens/AdminManageRoomSchedule";
import AdminManageRoomScheduleCreation from "../../screens/adminScreens/AdminManageRoomScheduleCreation";
import AdminManageRoomScheduleSubject from "../../screens/adminScreens/AdminManageRoomScheduleSubject";
import AdminManageRoomScheduleInstructor from "../../screens/adminScreens/AdminManageRoomScheduleInstructor";
import AdminManageRoomScheduleYearSection from "../../screens/adminScreens/AdminManageRoomScheduleYearSection";
import AdminManageRoomReservationHistory from "../../screens/adminScreens/AdminManageRoomReservationHistory";
import AdminManageEquipmentCategory from "../../screens/adminScreens/AdminManageEquipmentCategory";
import AdminManageEquipmentReservationHistory from "../../screens/adminScreens/AdminManageEquipmentReservationHistory";

const Stack = createNativeStackNavigator();

export default function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminDrawer" component={AdminDrawer} />

      <Stack.Screen 
        name="AdminManageUserDetail" 
        component={AdminManageUserDetail} 
        options={{ headerShown: true, title: "User Detail" }}
      />
      <Stack.Screen 
        name="AdminManageRoomDetail" 
        component={AdminManageRoomDetail} 
        options={{ headerShown: true, title: "Room Detail" }}
      />
      <Stack.Screen 
        name="AdminManageSemesterAndSchoolYear" 
        component={AdminManageSemesterAndSchoolYear} 
        options={{ headerShown: true, title: "Semester and  School Year" }}
      />
      <Stack.Screen 
        name="AdminManageRoomSchedule" 
        component={AdminManageRoomSchedule} 
        options={{ headerShown: true, title: "Room Schedule" }}
      />
      <Stack.Screen 
        name="AdminManageRoomScheduleCreation" 
        component={AdminManageRoomScheduleCreation} 
        options={{ headerShown: true, title: "Create Room Schedule" }}
      />
      <Stack.Screen 
        name="AdminManageRoomScheduleSubject" 
        component={AdminManageRoomScheduleSubject} 
        options={{ headerShown: true, title: "Manage Subject" }}
      />
      <Stack.Screen 
        name="AdminManageRoomScheduleInstructor" 
        component={AdminManageRoomScheduleInstructor} 
        options={{ headerShown: true, title: "Manage Instructor" }}
      />
      <Stack.Screen 
        name="AdminManageRoomScheduleYearSection" 
        component={AdminManageRoomScheduleYearSection} 
        options={{ headerShown: true, title: "Manage Year and Section" }}
      />
      <Stack.Screen 
        name="AdminManageRoomReservationHistory" 
        component={AdminManageRoomReservationHistory} 
        options={{ headerShown: true, title: "Room Reservation History" }}
      />
      <Stack.Screen 
        name="AdminManageEquipmentCategory" 
        component={AdminManageEquipmentCategory} 
        options={{ headerShown: true, title: "Manage Equipment Category" }}
      />
      <Stack.Screen 
        name="AdminManageEquipmentReservationHistory" 
        component={AdminManageEquipmentReservationHistory} 
        options={{ headerShown: true, title: "Equipment Reservation History" }}
      />
    </Stack.Navigator>
  );
}
