import React, { useEffect, useState, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, StatusBar, View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, FlatList, Modal } from 'react-native';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import { useFocusEffect } from '@react-navigation/native';
import Checkbox from 'expo-checkbox';
import { Octicons } from '@expo/vector-icons';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { API } from '../../config/Api';

const AddRoomSchema = Yup.object().shape({
  roomName: Yup.string()
      .min(3, 'Room name must be at least 3 characters')
      .required('Room name is required')
});

export default function AdminManageRoom({ navigation }) {
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [fullData, setFullData] = useState([]);
    const [room, setRoom] = useState([]);
    const [activeSemester, setActiveSemester] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedRooms, setSelectedRooms] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchRoomsAndSemester();
        setRefreshing(false);
    };

    const fetchRoomsAndSemester = useCallback(async () => {
    try {
      const semRes = await fetch(`${API}/semsy/active`);
      if (semRes.ok) {
        const semData = await semRes.json();
        setActiveSemester(semData);
      } else {
        setActiveSemester(null);
      }

    const roomRes = await fetch(`${API}/rooms`);
        if (roomRes.ok) {
            const roomData = await roomRes.json();
            setRoom(roomData);
            setFullData(roomData);
        }
        } catch (err) {
        console.error("Error fetching data:", err);
        } finally {
        setLoading(false);
        }
    }, [fetch]);

    useFocusEffect(
        useCallback(() => {
        fetchRoomsAndSemester();
        }, [fetchRoomsAndSemester])
    );

    // Search
    useEffect(() => {
        if (searchQuery.trim() === '') {
            setRoom(fullData);
        } else {
            const filteredData = fullData.filter((item) => {
            const room_name = item.room_name ? item.room_name.toLowerCase() : '';
            return room_name.includes(searchQuery.toLowerCase());
            });
            setRoom(filteredData);
        }
        }, [searchQuery, fullData]);
    
    const handleSearch = (query) => setSearchQuery(query);

    // Toggle single selection
    const toggleSelection = (roomId) => {
        if (selectedRooms.includes(roomId)) {
        setSelectedRooms(selectedRooms.filter((id) => id !== roomId));
        } else {
        setSelectedRooms([...selectedRooms, roomId]);
        }
    };

    // Select all
    const toggleSelectAll = () => {
        if (selectedRooms.length === room.length) {
        setSelectedRooms([]);
        } else {
        setSelectedRooms(room.map((r) => r.room_id));
        }
    };

    // Toggle unselect all
    const toggleUnselectAll = () => {
        setSelectedRooms([]);
    }

    // Add new room
    const handleAddRoom = async (values, { resetForm }) => {
        setLoading(true);
        try {
            const res = await fetch(`${API}/rooms`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(values),
            });
            const data = await res.json();

            if (!res.ok) {
            Alert.alert('Error', data.message || 'Failed to add room');
            } else {
            Alert.alert('Success', 'Room added successfully!');
            resetForm();
            setModalVisible(false);
            fetchRoomsAndSemester();
            }
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Unable to connect to server');
        } finally {
            setLoading(false);
        }
    };

    // Delete room
    const handleDeleteSelected = () => {
        if (selectedRooms.length === 0) {
            Alert.alert("No selection", "Please select at least one room.");
            return;
        }

        Alert.alert(
            "Confirm Delete",
            `Are you sure you want to delete ${selectedRooms.length} room(s)?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    try {
                    const res = await fetch(
                        `${API}/rooms?ids=${selectedRooms.join(",")}`,
                        { method: "DELETE" }
                    );
                    const data = await res.json();
                    if (res.ok) {
                        Alert.alert("Deleted", data.message);
                    } else {
                        Alert.alert("Error", data.message || "Failed to delete rooms");
                    }
                    setSelectedRooms([]);
                    fetchRoomsAndSemester();
                    } catch (err) {
                    console.error(err);
                    Alert.alert("Error", "Server error while deleting rooms");
                    }
                },
                },
            ]
        );
    };

    // Edit room
    const handleEditRoom = async (values, { resetForm }) => {
        if (!selectedRoom) return;
    
        setLoading(true);
        try {
          const res = await fetch(`${API}/rooms/${selectedRoom.room_id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(values),
          });
          const data = await res.json();
    
          if (!res.ok) {
            Alert.alert('Error', data.message || 'Failed to update room');
          } else {
            Alert.alert('Success', 'Room updated successfully!');
            resetForm();
            setModalVisible(false);
            setEditMode(false);
            setSelectedRoom(null);
            fetchRoomsAndSemester();
          }
        } catch (err) {
          console.error(err);
          Alert.alert('Error', 'Unable to connect to server');
        } finally {
          setLoading(false);
        }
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
        <>
            <TouchableOpacity style={styles.semsyButton} onPress={() => navigation.navigate("AdminManageSemesterAndSchoolYear")}>
                {activeSemester && activeSemester.sem_sy_semester && activeSemester.sem_sy_school_year ? (
                    <>
                        <Text style={styles.semsyButtonText}>
                            {activeSemester.sem_sy_semester}
                        </Text>
                        <Text style={styles.semsyButtonText}>
                            SY: {activeSemester.sem_sy_school_year}
                        </Text>
                    </>
                ) : (
                    <>
                        <Text style={styles.semsyButtonText}>Set  Semester</Text>
                        <Text style={styles.semsyButtonText}>& School Year</Text>
                    </>
                )}
            </TouchableOpacity>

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
                        <TouchableOpacity onPress={() => setSearchQuery('')} 
                        style={styles.xButton}>
                            <Octicons name="x" size={30} color="grey" />
                        </TouchableOpacity>
                    )}

                    {selectedRooms.length > 0 && (
                        <View style={styles.selectAllContainer}>
                            <Checkbox
                            value={selectedRooms.length === room.length && room.length > 0}
                            onValueChange={toggleSelectAll}
                            style={{ marginRight: 20 }}
                            />
                            <Text style={{fontSize: hp('2.2%'),fontWeight:'400'}}>Select All</Text>
                        </View>
                    )}

                    <FlatList
                        data={room}
                        keyExtractor={(item) => String(item.room_id)}
                        renderItem={({ item }) => (
                            <TouchableOpacity style={styles.roomRow}
                                onPress={() => {
                                    if(selectedRooms.length > 0){
                                        toggleSelection(item.room_id);
                                    }else{
                                        navigation.navigate("AdminManageRoomDetail", {
                                        roomId: item.room_id,
                                        roomName: item.room_name,
                                        activeSemester,
                                        });
                                    }
                                }}
                                onLongPress={() => toggleSelection(item.room_id)}
                            >
                                {selectedRooms.length > 0 && (
                                <Checkbox
                                    value={selectedRooms.includes(item.room_id)}
                                    onValueChange={() => toggleSelection(item.room_id)}
                                    style={{ marginRight: 20 }}
                                />
                                )}
                                <View style={styles.roomContainer}>
                                    <Text style={styles.roomName}>{item.room_name}</Text>
                                    {selectedRooms.length === 0 && (
                                        <TouchableOpacity style={styles.editButton}
                                            onPress={() => {
                                            setEditMode(true);
                                            setSelectedRoom(item);
                                            setModalVisible(true);
                                        }}>
                                            <Text style={styles.editButtonText}>Edit</Text>
                                        </TouchableOpacity>
                                    )}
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
                    {selectedRooms.length <= 0 && (
                        <TouchableOpacity style={styles.addRoomButton} 
                            onPress={() => {
                                setEditMode(false);
                                setSelectedRoom(null);
                                setModalVisible(true)}}>
                            <Text style={styles.addRoomButtonText}>Add new room</Text>
                        </TouchableOpacity>
                    )}

                    {selectedRooms.length > 0 && (
                        <View style={styles.deleteContainer}>
                            <TouchableOpacity style={styles.cancelButton} onPress={toggleUnselectAll}>
                                <Text style={styles.cancelButtonText}>Cancel Delete</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteSelected}>
                                <Text style={styles.deleteButtonText}>Delete Selected ({selectedRooms.length})</Text>
                            </TouchableOpacity>
                        </View>
                    )}


                    {/* Add Room Modal */}
                    <Modal visible={modalVisible} animationType="slide" transparent>
                        <View style={styles.modalContainer}>
                            <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>
                                {editMode ? 'Edit Room' : 'Register New Room'}
                            </Text>
                            <Formik initialValues={{ roomName: editMode && selectedRoom ? selectedRoom.room_name : '',}} 
                                validationSchema={AddRoomSchema} onSubmit={editMode ? handleEditRoom : handleAddRoom}>
                                {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                                <View>
                                    <TextInput
                                    style={styles.screenTextInput}
                                    placeholder='Room name'
                                    onChangeText={handleChange('roomName')}
                                    onBlur={handleBlur('roomName')}
                                    value={values.roomName}
                                    />
                                    {touched.roomName && errors.roomName && <Text style={styles.error}>{errors.roomName}</Text>}
                                    
                                    <View style={styles.buttonContainer}>
                                        <TouchableOpacity style={[styles.button, { backgroundColor: 'grey' }]}
                                        onPress={() => {
                                            setModalVisible(false);
                                            setEditMode(false);
                                            setSelectedRoom(null);}}>
                                            <Text style={styles.buttonText}>Cancel</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                                            <Text style={styles.buttonText}>
                                                {editMode ? 'Save Changes' : 'Register Room'}
                                            </Text>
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
        </>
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
    roomRow:{
        backgroundColor:'#FFF',
        borderRadius: 8,
        paddingVertical: 10,
        paddingLeft: 20,
        paddingRight: 10,
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center'
    },
    roomContainer:{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flex: 1
    },
    roomName:{
        fontSize: hp('3.2%'),//16px
        fontWeight: '500',
        color: '#602897'
    },
    editButton:{
        backgroundColor: '#602897',
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 8
    },
    editButtonText:{
        color: '#FFF'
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
    addRoomButton:{
        backgroundColor: '#602897',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 5,
        marginVertical: 10,
        height: hp('6.5%'),
    },
    addRoomButtonText:{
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
    semsyButton:{
        backgroundColor: "transparent",
        padding: 10,
        borderRadius: 8,
        marginVertical: 10,
        position: 'absolute',
        zIndex: 1,
        top: -65,
        right: wp('5%'),
        borderWidth: 1,
        borderColor: '#FFF',
        padding: 5
    },
    semsyButtonText:{
        color: 'white',
        fontSize: 12,
        width:'100%'
    }
});