import React, { useEffect, useState, useCallback } from 'react';
import { View, TextInput, TouchableOpacity, Alert, ActivityIndicator, FlatList, StyleSheet, Text, Modal } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Checkbox from 'expo-checkbox';
import {Octicons} from '@expo/vector-icons';
import { Formik } from "formik";
import * as Yup from "yup";
import { Picker } from "@react-native-picker/picker";

const UserSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().min(6, "Password too short").required("Password is required"),
  role: Yup.string().required("Role is required"),
});

export default function AdminManageUser({ navigation }) {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [fullData, setFullData] = useState([]);
  const [data, setData] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  // fetch users from API
  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API}/users`);
      if (res.ok) {
        const fetchedData = await res.json();
        setFullData(fetchedData);
        setData(fetchedData);
      }
    } catch (err) {
      console.error('Error fetching users', err);
    } finally {
      setLoading(false);
    }
  };

  // first load (mount only)
  useEffect(() => {
    fetchUsers();
  }, []);

  // focus reload (whenever screen is navigated back to)
  useFocusEffect(
    useCallback(() => {
      fetchUsers();
    }, [])
  );

  // pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchUsers();
    setRefreshing(false);
  };

  // search filter
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setData(fullData);
    } else {
      const filteredData = fullData.filter((item) => {
        const name = item.user_name ? item.user_name.toLowerCase() : '';
        const role = item.user_role ? item.user_role.toLowerCase() : '';
        return name.includes(searchQuery.toLowerCase()) || role.includes(searchQuery.toLowerCase());
      });
      setData(filteredData);
    }
  }, [searchQuery, fullData]);

  const handleSearch = (query) => setSearchQuery(query);

  const toggleSelection = (userId) => {
    let updated;
    if (selectedUsers.includes(userId)) {
      updated = selectedUsers.filter((id) => id !== userId);
    } else {
      updated = [...selectedUsers, userId];
    }
    setSelectedUsers(updated);
  };

  const toggleSelectAll = () => {
    if (selectedUsers.length === data.length) {
      setSelectedUsers([]); // unselect all
    } else {
      setSelectedUsers(data.map((u) => u.user_id)); // select all
    }
  };

  // Bulk delete
  const handleDeleteSelected = async () => {
    if (selectedUsers.length === 0) {
      Alert.alert('No selection', 'Please select at least one user.');
      return;
    }

    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to delete ${selectedUsers.length} user(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await fetch(
                `${API}/users?ids=${selectedUsers.join(',')}`,
                { method: 'DELETE' }
              );
              const dataRes = await res.json();
              if (res.ok) {
                Alert.alert('Deleted', dataRes.message);
                setSelectedUsers([]);
                fetchUsers();
              } else {
                Alert.alert('Error', dataRes.message || 'Failed to delete users');
              }
            } catch (err) {
              console.error(err);
              Alert.alert('Error', 'Failed to delete users');
            }
          },
        },
      ]
    );
  };
  const handleAddUser = async (values, { resetForm }) => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      
      if (!res.ok) {
        Alert.alert('Error', data.message || 'Failed to add user');
      } else {
        Alert.alert('Success', 'User added successfully!');
        resetForm();
        setModalVisible(false);
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size={80} color="#9CA3Af" />
      </View>
    );
  }

  return(
    <View style={{flex:1,paddingHorizontal:25}}>
      <View style={{flex:1}}>
        <TextInput
          placeholder="Search..."
          placeholderTextColor="#9CA3Af"
          value={searchQuery}
          onChangeText={handleSearch}
          style={styles.searchBar}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={{position:'absolute',top:15,right:15}}>
            <Octicons name='x' size={30} color='#9CA3Af' />
          </TouchableOpacity>
        )}
        {selectedUsers.length > 0 && (
          <View style={{flexDirection:'row',paddingLeft:10,marginBottom: 10}}>
            <Checkbox
              value={selectedUsers.length === data.length && data.length > 0}
              onValueChange={toggleSelectAll}
              style={{ marginRight:10 }}
            />
            <Text>Select All</Text>
          </View>
        )}
        <View style={styles.headerContainer}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.headerText}>Name</Text>
            </View>
            <Text style={styles.headerText}>Role</Text>
        </View>
        <FlatList
          data={data}
          keyExtractor={(item, index) =>
            item.user_id ? String(item.user_id) : `${item.user_email}-${index}`
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => {
                if (selectedUsers.length > 0) {
                  toggleSelection(item.user_id);
                } else {
                  navigation.navigate("AdminManageUserDetail", { userId: item.user_id });
                }
              }}
              onLongPress={() => toggleSelection(item.user_id)}
              style={styles.userRow}
            >
              {selectedUsers.length > 0 && (
                <Checkbox
                  value={selectedUsers.includes(item.user_id)}
                  onValueChange={() => toggleSelection(item.user_id)}
                  style={{ marginRight: 10 }}
                />
              )}
              <View style={{ width: selectedUsers.length > 0 ? '70%' : '80%' }}>
                <Text>{item.user_name}</Text>
              </View>
              <View style={{ width: '20%' }}>
                <Text>{item.user_role}</Text>
              </View>
            </TouchableOpacity>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          refreshing={refreshing}
          onRefresh={onRefresh}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No results found</Text>
            </View>
          )}
        />
      </View>
      {selectedUsers.length > 0 && (
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteSelected}>
          <Text style={styles.deleteBtnText}>
            Delete Selected ({selectedUsers.length})
          </Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add User</Text>

            <Formik
              initialValues={{ name: "", email: "", password: "", role: "" }}
              validationSchema={UserSchema}
              onSubmit={handleAddUser}
            >
              {({ handleChange, handleBlur, handleSubmit, setFieldValue, values, errors, touched }) => (
                <View>
                  <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    onChangeText={handleChange("name")}
                    onBlur={handleBlur("name")}
                    value={values.name}
                  />
                  {touched.name && errors.name && <Text style={styles.error}>{errors.name}</Text>}

                  <TextInput
                    style={styles.input}
                    placeholder="Email"
                    keyboardType="email-address"
                    onChangeText={handleChange("email")}
                    onBlur={handleBlur("email")}
                    value={values.email}
                  />
                  {touched.email && errors.email && <Text style={styles.error}>{errors.email}</Text>}

                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    secureTextEntry
                    onChangeText={handleChange("password")}
                    onBlur={handleBlur("password")}
                    value={values.password}
                  />
                  {touched.password && errors.password && <Text style={styles.error}>{errors.password}</Text>}

                  {/* Role Dropdown */}
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={values.role}
                      onValueChange={(itemValue) => setFieldValue("role", itemValue)}
                    >
                      <Picker.Item label="Select Role..." value="" style={{fontSize:16}} />
                      <Picker.Item label="Faculty" value="Faculty" style={{fontSize:16}} />
                      <Picker.Item label="Student" value="Student" style={{fontSize:16}} />
                      <Picker.Item label="Admin" value="Admin" style={{fontSize:16}} />
                    </Picker>
                  </View>
                  {touched.role && errors.role && <Text style={styles.error}>{errors.role}</Text>}

                  <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                    <Text style={styles.buttonText}>Add User</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.button, { backgroundColor: "grey" }]} 
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.buttonText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              )}
            </Formik>
          </View>
        </View>
      </Modal>
    </View>
  );

};
const styles = StyleSheet.create({
  searchBar: {
    height: 40,
    width: "100%",
    borderColor: 'darkgrey',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginVertical: 10,
    color: 'black',
  },
  headerContainer: {
    backgroundColor: 'darkgrey',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
    paddingLeft: 10,
    paddingRight: 40,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  headerText: {
    color: 'white',
    fontSize: 12
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#6D28D9',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabText: {
    fontSize: 28,
    color: '#fff',
    fontWeight: 'bold',
  },
  deleteBtn: {
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  deleteBtnText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderColor: '#9CA3Af',
  },
  emptyContainer: {
    marginTop: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3Af',
    fontStyle: 'italic',
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
    color: "#6D28D9",
  },
  input: {
    borderWidth: 1,
    borderColor: "grey",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    height: 50,
    fontSize: 16
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "grey",
    borderRadius: 8,
    marginBottom: 8,
    height: 50
  },
  button: {
    backgroundColor: "#6D28D9",
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  buttonText: { color: "white", textAlign: "center", fontWeight: "bold" },
  error: { color: "red", fontSize: 12, marginBottom: 5 },
})