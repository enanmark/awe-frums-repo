import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, StatusBar, View, Text, ActivityIndicator, FlatList, TextInput, TouchableOpacity, Alert, Modal } from 'react-native';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import { Picker } from "@react-native-picker/picker";
import { API } from '../../config/Api';

export default function AdminManageUserDetail({ route, navigation }) {
  const { role, id } = route.params;
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', newRole: '', email: '' });

  // Fetch user detail
  const fetchUser = async () => {
    try {
      const res = await fetch(`${API}/users/${role}/${id}`);
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        setForm({ name: data.name, newRole: role, email: data.email });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
      fetchUser();
    }, []);
  
  // Update user
  const handleUpdate = async () => {
    try {
      const res = await fetch(`${API}/users/${role}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert('Success', data.message);
        setEditing(false);
        fetchUser();
      } else {
        Alert.alert('Error', data.message || 'Update failed');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Unable to update user');
    }
  };

  // Delete user
  const handleDelete = async () => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this user?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await fetch(`${API}/users?roles=${role}&emails=${user.email}`, 
            { method: 'DELETE' });
            const data = await res.json();
            if (res.ok) {
              Alert.alert('Success', data.message);
              navigation.goBack();
            } else {
              Alert.alert('Error', data.message || 'Delete failed');
            }
          } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Unable to delete user');
          }
        },
      },
    ]);
  };

  if (loading) {
      return (
          <View style={styles.loaderContainer}>
          <ActivityIndicator size={80} color="#602897" />
          </View>
      );
  }

  return(
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#602897"/>
      <View style={styles.innerContainer}>
        {!editing ? (
          <>
            <View style={styles.userInfoContainer}>
              <View style={styles.labelContainer}>
                <Text style={styles.label}>Name:</Text>
                <Text style={styles.label}>Role:</Text>
                <Text style={styles.label}>Email:</Text>
              </View>
              <View style={styles.valueContainer}>
                <Text style={styles.value}>{user?.name}</Text>
                <Text style={styles.value}>{role}</Text>
                <Text style={styles.value}>{user?.email}</Text>
              </View>
            </View>

            <View style={styles.recentActivityContainer}>
              <Text style={styles.userActivityText}>User Activity</Text>
              <FlatList

                ListEmptyComponent={() => (
                  <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No results found</Text>
                  </View>
                )}
              />
            </View>
            
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.updateButton} onPress={() => setEditing(true)}>
                <Text style={styles.buttonText}>Update</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                <Text style={styles.buttonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.editContainer}>
            <Text style={styles.header}>Edit User</Text>
            <TextInput
              style={styles.input}
              value={form.name}
              onChangeText={(t) => setForm({ ...form, name: t })}
              placeholder="Name"
            />
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={form.newRole}
                onValueChange={(t) => setForm({ ...form, newRole: t })}
                style={styles.picker}
              >
                <Picker.Item label="Admin" value="admin" />
                <Picker.Item label="Instructor" value="instructor" />
                <Picker.Item label="Student" value="student" />
              </Picker>
            </View>
            <TextInput
              style={styles.input}
              value={form.email}
              onChangeText={(t) => setForm({ ...form, email: t })}
              placeholder="Email"
            />
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setEditing(false)}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
                <Text style={styles.buttonText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  loaderContainer:{
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
  container:{
      flex: 1,
      paddingHorizontal: wp('5.5%')//20
  },
  innerContainer:{
      flex: 1,
  },
  userInfoContainer:{
    backgroundColor: '#fff',
    marginVertical: 10,
    padding: 10,
    borderRadius: 8,
    flexDirection: 'row'
  },
  labelContainer:{
    paddingRight: 10
  },
  label:{
    fontSize: hp('2.2%'),//16px
  },
  value:{
    fontSize: hp('2.2%'),//16px
    fontWeight: '500'
  },
  recentActivityContainer:{
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    height: hp('68.5%'),
  },
  emptyContainer:{ 
      marginTop: 20, 
      alignItems: 'center' 
  },
  emptyText:{ 
      fontSize: 16, 
      color: 'grey', 
      fontStyle: 'italic' 
  },
  userActivityText:{
    fontSize: hp('2.2%'),//16px
    fontWeight: '500'
  },
  buttonContainer:{
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  updateButton:{
    backgroundColor: '#602897',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    marginVertical: 10,
    height: hp('6.5%'),
    padding: 10,
    width: wp('40%')
  },
  deleteButton:{
    backgroundColor: '#DC143C',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    marginVertical: 10,
    height: hp('6.5%'),
    padding: 10,
    width: wp('40%')
  },
  buttonText:{
    fontSize: hp('2.2%'),//16px
    color: '#FFF'
  },
  editContainer:{
    marginTop: '10',
  },
  header:{ 
    fontSize: 20, 
    fontWeight: 'bold', 
    marginVertical: 10,
    color: '#602897'
  },
  input:{
    backgroundColor: '#FFF',
    borderRadius: 8,
    fontSize: hp('2.2%'),
    height: hp('7.8%'),//56
    marginVertical: 3,
    marginBottom: 10,
    color: 'black',
    borderWidth: 1,
    borderColor: 'grey',
    padding: wp('4.5%')
  },
  pickerWrapper:{ 
    borderWidth: 1, 
    borderColor: 'grey', 
    borderRadius: 8, 
    marginBottom: 8, 
    height: hp('7.8%'),//56
    backgroundColor: '#FFF',
    paddingLeft: wp('2.5%')
  },
  cancelButton:{
    backgroundColor: 'grey',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    marginVertical: 10,
    height: hp('6.5%'),
    padding: 10,
    width: wp('40%')
  }
});