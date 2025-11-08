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

export default function AdminManageSubject({ navigation }) {
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [fullData, setFullData] = useState([]);
    const [subject, setSubject] = useState([]);

    const fetchSubjects = useCallback(async () => {
    try {
      const res = await fetch(`${API}/subjects`);
      if (res.ok) {
        const data = await res.json();
        console.log(data);
        setSubject(data);
      } else {
        setSubject([]);
      }
    } catch (err) {
      console.error("Error fetching subjects:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchSubjects();
    }, [fetchSubjects])
  );

    // Search
    useEffect(() => {
        if (searchQuery.trim() === '') {
            setSubject(fullData);
        } else {
            const filteredData = fullData.filter((item) => {
            const subject_name = item.subject_name ? item.subject_name.toLowerCase() : '';
            return subject_name.includes(searchQuery.toLowerCase());
            });
            setSubject(filteredData);
        }
    }, [searchQuery, fullData]);
    
    const handleSearch = (query) => setSearchQuery(query);

    return(
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#602897"/>
            <View style={styles.headerContainer}>
                <View style={styles.searchIconContainer}>
                    <Octicons name="search" size={24} color="grey" />
                </View>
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
            </View>
            <View style={styles.innerContainer}>
                <FlatList
                    data={subject}
                    keyExtractor={(item) => String(item.subject_id)}
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.subjectRow}>
                            <View style={styles.subjectContainer}>
                                <Text style={styles.subjectName}>{item.subject_code}</Text>
                                <TouchableOpacity style={styles.editButton}>
                                    <Text style={styles.editButtonText}>Edit</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    )}
                />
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
        backgroundColor: '#602897',
    },
    headerContainer:{
        backgroundColor: '#602897',
        paddingHorizontal: wp('5.5%'),//20,
        paddingBottom: 5
    },
    searchIconContainer:{
        position: 'absolute',
        top: hp('2.5%'),
        left: wp('7.8%'),
        zIndex: 1
    },
    searchBar:{
        width: '100%',
        height: hp('5.6%'),
        borderColor: 'grey', 
        borderWidth: 1, 
        borderRadius: 20, 
        paddingHorizontal: 10, 
        marginVertical: 10, 
        color: '#000',
        backgroundColor: '#FFF',
        paddingLeft: 40
    },
    xButton:{
        position: 'absolute',
        top: hp('2%'),
        right: wp('7%'),
    },
    innerContainer:{
        flex: 1,
        backgroundColor:'#f2f2f2',
        paddingHorizontal: wp('5.5%'),//20,
        borderTopRightRadius: 20,
        borderTopLeftRadius: 20,
        paddingVertical: 20
    },
    subjectRow:{
        backgroundColor:'#FFF',
        borderRadius: 12,
        paddingVertical: 10,
        paddingLeft: 20,
        paddingRight: 10,
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        borderColor: 'grey',
        borderWidth: .5
    },
    subjectContainer:{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flex: 1
    },
    subjectName:{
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
});