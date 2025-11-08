
import { StyleSheet, Text, StatusBar, View, TouchableOpacity } from 'react-native';
import { AuthContext } from "../../context/AuthContext";
import React, { useContext, useState } from 'react';

export default function App() {
  const { signOut } = useContext(AuthContext); 

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#602897"/>
      <Text>Student Dashboard</Text>
      <TouchableOpacity style={{backgroundColor:'grey',padding:10}}
        onPress={signOut}
      >
        <Text>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
