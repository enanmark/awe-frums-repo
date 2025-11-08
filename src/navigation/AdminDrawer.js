import React, { useContext } from "react";
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList, DrawerItem } from '@react-navigation/drawer';
import { AuthContext } from "../context/AuthContext";
import AdminDashboard from '../screens/AdminScreens/AdminDashboard';
import AdminManageUser from '../screens/AdminScreens/AdminManageUser';
import AdminManageRoom from '../screens/AdminScreens/AdminManageRoom';

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props) {
  const { signOut } = useContext(AuthContext);

  return (
    <DrawerContentScrollView {...props}>
      <DrawerItemList {...props} />
      <DrawerItem
        label="Logout"
        onPress={signOut}
        labelStyle={{ color: '#602897', fontSize: 16, }}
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
          backgroundColor: '#602897',   // header background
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
        drawerActiveTintColor: '#602897',       // active text/icon
        drawerInactiveTintColor: '#602897',        // inactive text/icon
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
      
    </Drawer.Navigator>
  );
}
