import React, { useEffect, useState, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, StatusBar, View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, FlatList, Modal } from 'react-native';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import { useFocusEffect } from '@react-navigation/native';
import Checkbox from 'expo-checkbox';
import { Octicons, Ionicons } from '@expo/vector-icons';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Picker } from '@react-native-picker/picker';
import { API } from '../../config/Api';

const SignUpSchema = Yup.object().shape({
  name: Yup.string()
      .min(3, 'Name must be at least 3 characters')
      .required('Full name is required'),
    email: Yup.string()
      .trim()
      .email('Invalid email format')
      .required('Email is required')
      .matches(/^[A-Za-z0-9._%+-]+@cbsua\.edu\.ph$/i, 'Email must end with @cbsua.edu.ph'),
    password: Yup.string()
      .min(8, 'Password must be at least 8 characters')
      .matches(/[A-Z]/, 'Must contain at least one uppercase letter')
      .matches(/[a-z]/, 'Must contain at least one lowercase letter')
      .matches(/[0-9]/, 'Must contain at least one number')
      .matches(/[@$!%*?&]/, 'Must contain at least one special character')
      .required('Password is required'),
    role: Yup.string()
      .oneOf(['admin', 'instructor', 'student'], 'Invalid role')
      .required('Role is required'),
});

export default function AdminManageUser({ navigation }) {
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [fullData, setFullData] = useState([]);
    const [data, setData] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [hidePassword, setHidePassword] = useState(true);

    // Fetch users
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
    
    useEffect(() => {
        fetchUsers();
      }, []);
    
    useFocusEffect(
        useCallback(() => {
            fetchUsers();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchUsers();
        setRefreshing(false);
    };

    // Search
    useEffect(() => {
        if (searchQuery.trim() === '') {
          setData(fullData);
        } else {
          const filteredData = fullData.filter((item) => {
            const name = item.name ? item.name.toLowerCase() : '';
            const role = item.role ? item.role.toLowerCase() : '';
            const email = item.email ? item.email.toLowerCase() : '';
            return name.includes(searchQuery.toLowerCase()) || role.includes(searchQuery.toLowerCase()) || email.includes(searchQuery.toLowerCase());
          });
          setData(filteredData);
        }
      }, [searchQuery, fullData]);
    
      const handleSearch = (query) => setSearchQuery(query);


    // Toggle select
    const toggleSelection = (userEmail) => {
        let updated;
        if (selectedUsers.includes(userEmail)) {
        updated = selectedUsers.filter((email) => email !== userEmail);
        } else {
        updated = [...selectedUsers, userEmail];
        }
        setSelectedUsers(updated);
    };

    // Toggle select all
    const toggleSelectAll = () => {
        if (selectedUsers.length === data.length) {
        setSelectedUsers([]);
        } else {
        setSelectedUsers(data.map((u) => u.email));
        }
    };

    // Toggle unselect all
    const toggleUnselectAll = () => {
        setSelectedUsers([]);
    }

    // Add new user
    const handleAddUser = async (values, { resetForm }) => {
        setLoading(true);
        try {
            const res = await fetch(`${API}/users`, {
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

    // Delete users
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
                // Group selected users by role
                const groupedByRole = data
                .filter((user) => selectedUsers.includes(user.email)) // <-- use email, not id
                .reduce((acc, user) => {
                    if (!acc[user.role]) acc[user.role] = [];
                    acc[user.role].push(user.email); // <-- use email for unique identification
                    return acc;
                }, {});

                // Delete users by role group
                for (const [role, emails] of Object.entries(groupedByRole)) {
                const res = await fetch(
                    `${API}/users?roles=${role}&emails=${emails.join(',')}`, // <-- emails instead of ids
                    { method: 'DELETE' }
                );

                if (!res.ok) {
                    console.warn(`Failed to delete some ${role}(s)`);
                }
                }

                Alert.alert('Deleted', 'Selected users deleted successfully.');
                setSelectedUsers([]);
                fetchUsers();
            } catch (err) {
                console.error(err);
                Alert.alert('Error', 'Failed to delete users');
            }
            },
        },
        ]
    );
    };

    //loading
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
                <TextInput
                    placeholder="Search..."
                    placeholderTextColor="grey"
                    value={searchQuery}
                    onChangeText={handleSearch}
                    style={styles.searchBar}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.xButton}>
                        <Octicons name="x" size={30} color="grey" />
                    </TouchableOpacity>
                )}

                {selectedUsers.length > 0 && (
                    <View style={styles.selectAllContainer}>
                        <Checkbox
                        value={selectedUsers.length === data.length && data.length > 0}
                        onValueChange={toggleSelectAll}
                        style={{ marginRight: 20 }}
                        />
                        <Text style={{fontSize: hp('2.2%'),fontWeight:'400'}}>Select All</Text>
                    </View>
                )}

                <FlatList
                    data={data}
                    keyExtractor={(item, index) => `${item.email}-${item.role}-${index}`}
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.userRow}
                            onPress={() => {
                                if (selectedUsers.length > 0) {
                                    toggleSelection(item.email);
                                } else {
                                    navigation.navigate('AdminManageUserDetail', { role: item.role, id: item.id });
                                }
                            }}
                            onLongPress={() => toggleSelection(item.email)}
                        >
                            {selectedUsers.length > 0 && (
                                <Checkbox
                                value={selectedUsers.includes(item.email)}
                                onValueChange={() => toggleSelection(item.email)}
                                style={{ marginRight: 20 }}
                                />
                            )}
                            <View style={styles.userContainer}>
                                <View>
                                    <Text style={styles.name}>{item.name}</Text>
                                    <Text style={styles.role}>{item.role}</Text>
                                    <Text style={styles.email}>{item.email}</Text>
                                </View>
                                <Octicons name="chevron-right" size={30} color="grey" />
                            </View>
                        </TouchableOpacity>
                    )}
                    ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    ListEmptyComponent={() => (
                        <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No results found</Text>
                        </View>
                    )}
                />

                {selectedUsers.length <= 0 && (
                    <TouchableOpacity style={styles.addUserButton} onPress={() => setModalVisible(true)}>
                        <Text style={styles.addUserButtonText}>Add new user</Text>
                    </TouchableOpacity>
                )}

                {selectedUsers.length > 0 && (
                    <View style={styles.deleteContainer}>
                        <TouchableOpacity style={styles.cancelButton} onPress={toggleUnselectAll}>
                            <Text style={styles.cancelButtonText}>Cancel Delete</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteSelected}>
                            <Text style={styles.deleteButtonText}>Delete Selected ({selectedUsers.length})</Text>
                        </TouchableOpacity>
                    </View>
                )}
                
                {/* Add User Modal */}
                <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Register New Account</Text>
                    <Formik initialValues={{ name: '', email: '', password: '', role: '' }} validationSchema={SignUpSchema} onSubmit={handleAddUser}>
                        {({ handleChange, handleBlur, handleSubmit, setFieldValue, values, errors, touched }) => (
                        <View>
                            <MyTextInput
                            label="Full Name"
                            placeholder='Shernan Mark Iglesia'
                            onChangeText={handleChange('name')}
                            onBlur={handleBlur('name')}
                            value={values.name}
                            />
                            {touched.name && errors.name && <Text style={styles.error}>{errors.name}</Text>}
                            
                            <MyTextInput
                            label="Email"
                            placeholder='shernan@cbsua.edu.ph'
                            onChangeText={handleChange('email')}
                            onBlur={handleBlur('email')}
                            value={values.email}
                            keyboardType='email-address'
                            />
                            {touched.email && errors.email && <Text style={styles.error}>{errors.email}</Text>}
                            
                            <MyTextInput
                                label="Password"
                                placeholder='* * * * * * * *'
                                onChangeText={handleChange('password')}
                                onBlur={handleBlur('password')}
                                value={values.password}
                                secureTextEntry = {hidePassword}
                                isPassword={true}
                                hidePassword={hidePassword}
                                setHidePassword={setHidePassword}
                            />
                            {touched.password && errors.password && <Text style={styles.error}>{errors.password}</Text>}
        
                            {/* Role Dropdown */}
                            <Text style={[styles.screenTextInputLabel,{paddingBottom:5}]}>Role</Text>
                            <View style={styles.pickerWrapper}>
                            <Picker selectedValue={values.role} onValueChange={(itemValue) => setFieldValue('role', itemValue)}>
                                <Picker.Item label="Select Role..." value="" />
                                <Picker.Item label="Admin" value="admin" />
                                <Picker.Item label="Instructor" value="instructor" />
                                <Picker.Item label="Student" value="student" />
                            </Picker>
                            </View>
                            {touched.role && errors.role && <Text style={styles.error}>{errors.role}</Text>}
        
                            <View style={styles.buttonContainer}>
                                <TouchableOpacity style={[styles.button, { backgroundColor: 'grey' }]}
                                onPress={() => setModalVisible(false)}
                                >
                                    <Text style={styles.buttonText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                                    <Text style={styles.buttonText}>Register User</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        )}
                    </Formik>
                    </View>
                </View>
                </Modal>
            </View>
        </SafeAreaView>
    );
};

const MyTextInput = ({label, icon, isPassword, hidePassword, setHidePassword, ...props}) => {
    return(
        <View>
            <Text style={styles.screenTextInputLabel}>{label}</Text>
            <TextInput style={styles.screenTextInput} {...props} />
            {isPassword && (
                <TouchableOpacity style={styles.eyeIcon} onPress={() => setHidePassword(!hidePassword)}>
                    <Ionicons name={hidePassword ? 'eye-off' : 'eye'} size={30} />
                </TouchableOpacity>
            )}
        </View>
    )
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
    searchBar:{
        width: '100%',
        height: hp('5.6%'),
        borderColor: 'grey', 
        borderWidth: 1, 
        borderRadius: 5, 
        paddingHorizontal: 10, 
        marginVertical: 10, 
        color: '#000',
        backgroundColor: '#FFF',
        paddingLeft: 10
    },
    xButton:{
        position: 'absolute',
        top: hp('2%'),
        right: wp('2%'),
    },
    userRow:{
        backgroundColor:'#FFF',
        borderRadius: 8,
        paddingVertical: 10,
        paddingLeft: 20,
        paddingRight: 10,
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center'
    },
    userContainer:{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flex: 1
    },
    name:{
        fontSize: hp('2.2%'),//16px
        fontWeight: '500'
    },
    role:{
        fontSize: hp('2.2%'),//16px
        color: 'rgba(5, 5, 19, 1)'
    },
    email:{

    },
    emptyContainer:{ 
        marginTop: 40, 
        alignItems: 'center' 
    },
    emptyText:{ 
        fontSize: 16, 
        color: 'grey', 
        fontStyle: 'italic' 
    },
    selectAllContainer: {
        flexDirection: 'row',
        paddingLeft: 20,
        marginBottom: 10
    },
    addUserButton:{
        backgroundColor: '#602897',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 5,
        marginVertical: 10,
        height: hp('6.5%'),
    },
    addUserButtonText:{
        fontSize: hp('2.2%'),//16px
        color: '#FFF'
    },
    deleteContainer:{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cancelButton:{
        backgroundColor: 'grey',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 5,
        marginVertical: 10,
        height: hp('6.5%'),
        padding: 10
    },
    cancelButtonText:{
        fontSize: hp('2.2%'),//16px
        color: '#FFF'
    },
    deleteButton:{
        backgroundColor: '#DC143C',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 5,
        marginVertical: 10,
        height: hp('6.5%'),
        padding: 10
    },
    deleteButtonText:{
        fontSize: hp('2.2%'),//16px
        color: '#FFF'
    },
    modalContainer:{ 
        flex: 1, 
        justifyContent: 'center', 
        backgroundColor: 'rgba(31, 28, 28, 0.5)', 
        padding: 20 
    },
    modalContent:{ 
        backgroundColor: 'white', 
        borderRadius: 10, 
        padding: 20, 
        elevation: 5 
    },
    modalTitle:{ 
        fontSize: 20, 
        fontWeight: 'bold', 
        marginBottom: 15, 
        textAlign: 'center', 
        color: '#602897' 
    },
    screenTextInputLabel:{
        fontSize: hp('2.2%'),//16px
        textAlign:'left'
    },
    screenTextInput:{
        backgroundColor: 'white',
        borderRadius: 8,
        fontSize: hp('2.2%'),
        height: hp('7.8%'),//56
        marginVertical: 3,
        marginBottom: 10,
        color: 'black',
        borderWidth: 1,
        borderColor: 'grey',
        padding: wp('4.5%') //16
    },
    eyeIcon:{
        right: 15,
        top: 38,
        position: 'absolute',
        zIndex:1,
    },
    pickerWrapper:{ 
        borderWidth: 1, 
        borderColor: 'grey', 
        borderRadius: 8, 
        marginBottom: 8, 
        height: hp('7.8%'),//56
        paddingLeft: wp('2.5%') //16
    },
    buttonContainer:{
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    button:{ 
        backgroundColor: '#602897', 
        padding: 15, 
        borderRadius: 8, 
        marginTop: 10 
    },
    buttonText:{ 
        color: 'white', 
        textAlign: 'center', 
        fontWeight: 'bold' 
    },
    error:{ 
        color: 'red', 
        fontSize: 12, 
        marginBottom: 5 
    },
});