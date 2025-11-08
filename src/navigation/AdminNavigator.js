import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AdminDrawer from './AdminDrawer';
import AdminManageUserDetail from "../screens/AdminScreens/AdminManageUserDetail";
import AdminManageSemesterAndSchoolYear from "../screens/AdminScreens/AdminManageSemesterAndSchoolYear";
import AdminManageRoomDetail from "../screens/AdminScreens/AdminManageRoomDetail";
import AdminManageRoomSchedule from '../screens/AdminScreens/AdminManageRoomSchedule';
import AdminManageRoomScheduleCreation from '../screens/AdminScreens/AdminManageRoomScheduleCreation';
import AdminManageSubject from '../screens/AdminScreens/AdminManageSubject';
import AdminManageYearSection from '../screens/AdminScreens/AdminManageYearSection';


const Stack = createNativeStackNavigator();

export default function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminDrawer" component={AdminDrawer} />
      <Stack.Screen 
        name="AdminManageUserDetail" 
        component={AdminManageUserDetail} 
        options={{ 
          headerShown: true, 
          title: "User Detail",
          headerStyle: {
            backgroundColor: '#602897',
          },
          headerTintColor: '#FFF',
          headerTitleStyle: {
            color: '#FFF',
            fontWeight: 'bold',
          }
         }}
      />
      <Stack.Screen 
        name="AdminManageSemesterAndSchoolYear" 
        component={AdminManageSemesterAndSchoolYear} 
        options={{ 
          headerShown: true, 
          title: "Semester and School Year",
          headerStyle: {
            backgroundColor: '#602897',
          },
          headerTintColor: '#FFF',
          headerTitleStyle: {
            color: '#FFF',
            fontWeight: 'bold',
          }
         }}
      />
      <Stack.Screen 
        name="AdminManageRoomDetail" 
        component={AdminManageRoomDetail} 
        options={{ 
          headerShown: true, 
          title: "Room Assignment",
          headerStyle: {
            backgroundColor: '#602897',
          },
          headerShadowVisible: false,
          headerTintColor: '#FFF',
          headerTitleStyle: {
            color: '#FFF',
            fontWeight: 'bold',
          }
         }}
      />
      <Stack.Screen 
        name="AdminManageRoomSchedule" 
        component={AdminManageRoomSchedule} 
        options={{ 
          headerShown: true, 
          title: "Manage Room Schedule",
          headerStyle: {
            backgroundColor: '#602897',
          },
          headerShadowVisible: false,
          headerTintColor: '#FFF',
          headerTitleStyle: {
            color: '#FFF',
            fontWeight: 'bold',
          }
        }}
      />
      <Stack.Screen 
        name="AdminManageRoomScheduleCreation" 
        component={AdminManageRoomScheduleCreation} 
        options={{ 
          headerShown: true, 
          title: "Create Room Schedule",
          headerStyle: {
            backgroundColor: '#602897',
          },
          headerShadowVisible: false,
          headerTintColor: '#FFF',
          headerTitleStyle: {
            color: '#FFF',
            fontWeight: 'bold',
          }
        }}
      />
      <Stack.Screen 
        name="AdminManageSubject" 
        component={AdminManageSubject} 
        options={{ 
          headerShown: true, 
          title: "Manage Subject",
          headerStyle: {
            backgroundColor: '#602897',
          },
          headerShadowVisible: false,
          headerTintColor: '#FFF',
          headerTitleStyle: {
            color: '#FFF',
            fontWeight: 'bold',
          }
        }}
      />
      <Stack.Screen 
        name="AdminManageYearSection" 
        component={AdminManageYearSection} 
        options={{ 
          headerShown: true, 
          title: "Manage Year and Section",
          headerStyle: {
            backgroundColor: '#602897',
          },
          headerShadowVisible: false,
          headerTintColor: '#FFF',
          headerTitleStyle: {
            color: '#FFF',
            fontWeight: 'bold',
          }
        }}
      />

    </Stack.Navigator>
  );
}