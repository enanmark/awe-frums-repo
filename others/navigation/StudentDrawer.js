import React, { useContext } from "react";
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList, DrawerItem } from '@react-navigation/drawer';
import { AuthContext } from "../context/AuthContext";
import StudentDashboard from '../../screens/studentScreens/StudentDashboard';
import StudentViewRoom from '../../screens/studentScreens/StudentViewRoom';
import StudentViewEquipment from '../../screens/studentScreens/StudentViewEquipment';
import StudentViewEquipmentReservation from '../../screens/studentScreens/StudentViewEquipmentReservation';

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

export default function StudentDrawer() {
  return (
    <Drawer.Navigator
      initialRouteName="StudentDashboard"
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
        name="StudentDashboard"
        component={StudentDashboard}
        options={{ title: 'Student Dashboard' }}
      />
      <Drawer.Screen
        name="StudentViewRoom"
        component={StudentViewRoom}
        options={{ title: 'View Room' }}
      />
      <Drawer.Screen
        name="StudentViewEquipment"
        component={StudentViewEquipment}
        options={{ title: 'View Equipment' }}
      />
      <Drawer.Screen
        name="StudentViewEquipmentReservation"
        component={StudentViewEquipmentReservation}
        options={{ title: 'Equipment Reservation' }}
      />
    </Drawer.Navigator>
  );
}
