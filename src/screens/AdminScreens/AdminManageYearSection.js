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
                <Text>Hello</Text>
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
        paddingHorizontal: wp('5.5%'),//20
        paddingBottom: 5
    },
    searchBar:{
        width: '100%',
        height: hp('5.6%'),
        borderColor: 'grey', 
        borderWidth: .5, 
        borderRadius: 20, 
        paddingHorizontal: 10, 
        marginVertical: 10, 
        color: '#000',
        backgroundColor: '#FFF',
        paddingLeft: 10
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
        borderTopLeftRadius: 20
    },
});