import React, { useContext } from "react";
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList, DrawerItem } from '@react-navigation/drawer';
import { AuthContext } from "../context/AuthContext";
import AdminDashboard from '../../screens/adminScreens/AdminDashboard';
import AdminManageUser from '../../screens/adminScreens/AdminManageUser';
import AdminManageRoom from '../../screens/adminScreens/AdminManageRoom';
import AdminManageRoomReservation from '../../screens/adminScreens/AdminManageRoomReservation';
import AdminManageEquipment from '../../screens/adminScreens/AdminManageEquipment';
import AdminManageEquipmentReservation from '../../screens/adminScreens/AdminManageEquipmentReservation';
import AdminViewActivityLog from '../../screens/adminScreens/AdminViewActivityLog';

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

export default function AdminDrawer() {
  return (
    <Drawer.Navigator
      initialRouteName="AdminDashboard"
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
        name="AdminDashboard"
        component={AdminDashboard}
        options={{ title: 'Dashboard'}}
      />
      <Drawer.Screen
        name="AdminManageUser"
        component={AdminManageUser}
        options={{ title: 'Manage User'}}
      />
      <Drawer.Screen
        name="AdminManageRoom"
        component={AdminManageRoom}
        options={{ title: 'Manage Room'}}
      />
      <Drawer.Screen
        name="AdminManageRoomReservation"
        component={AdminManageRoomReservation}
        options={{ title: 'Manage Room Reservation'}}
      />
      <Drawer.Screen
        name="AdminManageEquipment"
        component={AdminManageEquipment}
        options={{ title: 'Manage Equipment'}}
      />
      <Drawer.Screen
        name="AdminManageEquipmentReservation"
        component={AdminManageEquipmentReservation}
        options={{ title: 'Manage Equipment Reservation'}}
      />
      <Drawer.Screen
        name="AdminViewActivityLog"
        component={AdminViewActivityLog}
        options={{ title: 'View Activity Log'}}
      />
    </Drawer.Navigator>
  );
}
