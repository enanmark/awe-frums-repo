import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { AuthContext } from "../../context/AuthContext";
import React, { useContext, useState } from 'react';

export default function App() {
  const { signOut } = useContext(AuthContext); 

  return (
    <View style={styles.container}>
      <Text>Instructor Dashboard</Text>
      <StatusBar style="auto" />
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
