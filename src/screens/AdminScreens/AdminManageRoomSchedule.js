import React, { useEffect, useState, useCallback } from 'react';
import { useRoute } from "@react-navigation/native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, StatusBar, View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, FlatList, Modal } from 'react-native';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import { useFocusEffect } from '@react-navigation/native';
import Checkbox from 'expo-checkbox';
import { Octicons } from '@expo/vector-icons';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { API } from '../../config/Api';

export default function AdminManageRoomSchedule({ navigation }) {
    const route = useRoute();
    const { roomId, roomName, activeSemester } = route.params || {};
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [fullData, setFullData] = useState([]);
    const [roomSchedule, setRoomSchedule] = useState([]);

    // Fetch schedules
    // const fetchTimetable = async () => {
    // setLoading(true);
    // try {
    //     const res = await fetch(`${API}/schedules/room/${roomId}`);
    //     console.log(res.status);
    //     const data = await res.json();
    //     if (res.ok) {
    //     setSchedules(data);
    //     } else {
    //     Alert.alert("Error", data.message || "Failed to fetch schedules");
    //     }
    // } catch (err) {
    //     console.error("Error fetching schedules:", err);
    // } finally {
    //     setLoading(false);
    // }
    // };

    // useEffect(() => {
    // fetchTimetable();
    // }, []);


    // Search
    useEffect(() => {
        if (searchQuery.trim() === '') {
            setRoomSchedule(fullData);
        } else {
            const filteredData = fullData.filter((item) => {
            //const room_schedule = item.room_name ? item.room_name.toLowerCase() : '';
            return room_schedule.includes(searchQuery.toLowerCase());
            });
            setRoomSchedule(filteredData);
        }
        }, [searchQuery, fullData]);
    
    const handleSearch = (query) => setSearchQuery(query);

    return(
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#602897"/>
            <View style={styles.innerContainer}>
                <View style={styles.headerContainer}>
                    <Text style={styles.roomnameText}>Room: {roomName}</Text>
                    <Text style={styles.semsyText}>{activeSemester.sem_sy_semester}, SY {activeSemester.sem_sy_school_year}</Text>
                </View>
                
                <View style={styles.contentContainer}>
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

                    <FlatList

                    />
                    <TouchableOpacity style={styles.addScheduleButton}
                        onPress={() =>
                        navigation.navigate("AdminManageRoomScheduleCreation", {
                            roomId,
                            roomName,
                            activeSemester,
                        })}>
                        <Text style={styles.addScheduleButtonText}>Add Schedule</Text>
                    </TouchableOpacity>
                </View>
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
        //paddingHorizontal: wp('5.5%')//20
    },
    innerContainer:{
        flex: 1,
    },
    contentContainer:{
        paddingHorizontal: wp('5.5%'),
        flex: 1
    },
    headerContainer:{
      padding: 10,
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#602897',
      borderBottomRightRadius: 20,
      borderBottomLeftRadius: 20
    },
    semsyText:{
      fontWeight: 'bold',
      color: '#FFF'
    },
    roomnameText:{
      fontWeight: 'bold',
      color: '#FFF'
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
    addScheduleButton:{
        backgroundColor: '#602897',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 5,
        marginVertical: 10,
        height: hp('6.5%'),
    },
    addScheduleButtonText:{
        fontSize: hp('2.2%'),//16px
        color: '#FFF'
    },
});