import React, { useContext } from "react";
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList, DrawerItem } from '@react-navigation/drawer';
import { AuthContext } from "../context/AuthContext";
import FacultyDashboard from '../../screens/facultyScreens/FacultyDashboard';
import FacultyViewSchedule from "../../screens/facultyScreens/FacultyViewSchedule";
import FacultyViewRoom from "../../screens/facultyScreens/FacultyViewRoom";
import FacultyViewRoomReservation from "../../screens/facultyScreens/FacultyViewRoomReservation";
import FacultyViewEquipment from "../../screens/facultyScreens/FacultyViewEquipment";
import FacultyViewEquipmentReservation from "../../screens/facultyScreens/FacultyViewEquipmentReservation";

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props) {
  const { signOut } = useContext(AuthContext);

  return (
    <DrawerContentScrollView {...props}>
      <DrawerItemList {...props} />
      <DrawerItem
        label="Logout"
        onPress={signOut}
        labelStyle={{ color: '#6D28D9', fontSize: 16, }}
      />
    </DrawerContentScrollView>
  );
}

export default function FacultyDrawer() {
  return (
    <Drawer.Navigator
      initialRouteName="FacultyDashboard"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerStyle: {
          backgroundColor: '#6D28D9',   // header background
          shadowOpacity: 0,             // remove bottom border shadow
          elevation: 0,
        },
        headerTitleStyle: {
          fontSize: 20,                 // font size of header
          fontWeight: 'bold',
          color: '#fff',
        },
        headerTintColor: '#fff',        // color of back/menu icons
        drawerActiveBackgroundColor: '#d6c9e9ff', // active item background
        drawerActiveTintColor: '#6D28D9',       // active text/icon
        drawerInactiveTintColor: '#6D28D9',        // inactive text/icon
        drawerLabelStyle: {
          fontSize: 16,
        },
        }}
    >
      <Drawer.Screen
        name="FacultyDashboard"
        component={FacultyDashboard}
        options={{ title: 'Faculty Dashboard'}}
      />
      <Drawer.Screen
        name="FacultyViewSchedule"
        component={FacultyViewSchedule}
        options={{ title: 'View Schedule'}}
      />
      <Drawer.Screen
        name="FacultyViewRoom"
        component={FacultyViewRoom}
        options={{ title: 'View Room'}}
      />
      <Drawer.Screen
        name="FacultyViewRoomReservation"
        component={FacultyViewRoomReservation}
        options={{ title: 'Room Reservation'}}
      />
      <Drawer.Screen
        name="FacultyViewEquipment"
        component={FacultyViewEquipment}
        options={{ title: 'View Equipment'}}
      />
      <Drawer.Screen
        name="FacultyViewEquipmentReservation"
        component={FacultyViewEquipmentReservation}
        options={{ title: 'Equipment Reservation'}}
      />
    </Drawer.Navigator>
  );
}
