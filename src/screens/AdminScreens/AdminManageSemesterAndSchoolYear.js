import React, { useEffect, useState, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, StatusBar, View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, FlatList, Modal, Platform } from 'react-native';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import Checkbox from 'expo-checkbox';
import { Octicons, Ionicons } from '@expo/vector-icons';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import moment from "moment";
import { API } from '../../config/Api';

const AddSemesterSchoolYearSchema = Yup.object().shape({
    semester: Yup.string()
        .oneOf(['1st Semester', '2nd Semester', 'Summer'], 'Invalid role')
        .required('Semester is required'),
    schoolYear: Yup.string()
        .required('School year is required'),
    startDate: Yup.date()
        .required('Start date is required'),
    endDate: Yup.date()
        .required('End date is required')
        .test("is-after", "End date must be after start date", function (value) {
        const { startDate } = this.parent;
        return startDate && value > startDate;
        }),
});

export default function AdminManageSemesterAndSchoolYear() {

    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [fullData, setFullData] = useState([]);
    const [semsy, setSemsy] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [selectedSemsy, setSelectedSemsy] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const [modalVisible, setModalVisible] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [startDate, setStartDate] = useState(new Date());
    const [endDate, setEndDate] = useState(new Date());
    const [showStartPicker, setShowStartPicker] = useState(false);
    const [showEndPicker, setShowEndPicker] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchSemsy();
        setRefreshing(false);
    };

    // Fetch semesters
    const fetchSemsy = useCallback(async () => {
    try {
        const res = await fetch(`${API}/semsy`);
        if (res.ok) {
        const data = await res.json();
        //console.log(data);
        setFullData(data);
        setSemsy(data);
        }
    } catch (err) {
        console.error('Error fetching semesters:', err);
    } finally {
        setLoading(false);
    }
    }, [fetch]);

    useEffect(() => {
    fetchSemsy();
    }, []);


    // Search
    useEffect(() => {
        if (searchQuery.trim() === '') {
            setSemsy(fullData);
        } else {
            const filteredData = fullData.filter((item) => {
            const sem_sy_semester = item.sem_sy_semester ? item.sem_sy_semester.toLowerCase() : '';
            const sem_sy_school_year = item.sem_sy_school_year ? item.sem_sy_school_year.toLowerCase() : '';
            const sem_sy_start_date = item.sem_sy_start_date ? item.sem_sy_start_date.toLowerCase() : '';
            const sem_sy_end_date = item.sem_sy_end_date ? item.sem_sy_end_date.toLowerCase() : '';
            return sem_sy_semester.includes(searchQuery.toLowerCase()) ||
                    sem_sy_school_year.includes(searchQuery.toLowerCase()) ||
                    sem_sy_start_date.includes(searchQuery.toLowerCase()) ||
                    sem_sy_end_date.includes(searchQuery.toLowerCase());
            });
            setSemsy(filteredData);
        }
        }, [searchQuery, fullData]);
    
    const handleSearch = (query) => setSearchQuery(query);

    // Toggle single selection
    const toggleSelection = (semsyId) => {
        if (selectedIds.includes(semsyId)) {
        setSelectedIds(selectedIds.filter((id) => id !== semsyId));
        } else {
        setSelectedIds([...selectedIds, semsyId]);
        }
    };

    // Select all
    const toggleSelectAll = () => {
        if (selectedIds.length === semsy.length) {
        setSelectedIds([]);
        } else {
        setSelectedIds(semsy.map((s) => s.sem_sy_id));
        }
    };
    // Toggle unselect all
    const toggleUnselectAll = () => {
        setSelectedIds([]);
    }

    // Add new semester and school year
    const handleAddSemsy = async (values, { resetForm }) => {
        setLoading(true);
        try {
            const res = await fetch(`${API}/semsy`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(values),
            });
            console.log(res.status);
            const data = await res.json();

            if (!res.ok) {
            Alert.alert('Error', data.message || 'Failed to add semester and school year');
            } else {
            Alert.alert('Success', 'Semester and school year added successfully!');
            resetForm();
            setModalVisible(false);
            fetchSemsy();
            }
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Unable to connect to server');
        } finally {
            setLoading(false);
        }
    };

    // Edit semester and school year
    const handleEditSemsy = async (values, { resetForm }) => {
        if (!selectedSemsy) return;
    
        setLoading(true);
        try {
            const res = await fetch(`${API}/semsy/${selectedSemsy.sem_sy_id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(values),
            });
            const data = await res.json();
    
            if (!res.ok) {
            Alert.alert('Error', data.message || 'Failed to update semester and school year');
            } else {
            Alert.alert('Success', 'Semester and school year updated successfully!');
            resetForm();
            setModalVisible(false);
            setEditMode(false);
            setSelectedSemsy(null);
            fetchSemsy();
            }
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Unable to connect to server');
        } finally {
            setLoading(false);
        }
        };

    // Delete semester and school year
    const handleDeleteSelected = () => {
        if (selectedIds.length === 0) {
            Alert.alert("No selection", "Please select at least one.");
            return;
        }

        Alert.alert(
            "Confirm Delete",
            `Are you sure you want to delete ${selectedIds.length} semester(s) and school year(s)?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    try {
                    const res = await fetch(
                        `${API}/semsy?ids=${selectedIds.join(",")}`,
                        { method: "DELETE" }
                    );
                    const data = await res.json();
                    if (res.ok) {
                        Alert.alert("Deleted", data.message);
                    } else {
                        Alert.alert("Error", data.message || "Failed to delete semester and school year");
                    }
                    setSelectedIds([]);
                    fetchSemsy();
                    } catch (err) {
                    console.error(err);
                    Alert.alert("Error", "Server error while deleting semester and school year");
                    }
                },
                },
            ]
        );
    };

    // Set active semester
    const handleSetActive = async (id) => {
    try {
        const res = await fetch(`${API}/semsy/${id}/setActive`, {
        method: 'PUT',
        });
        const data = await res.json();
        if (res.ok) {
        Alert.alert('Success', data.message);
        fetchSemsy();
        } else {
        Alert.alert('Error', data.message || 'Failed to set active');
        }
    } catch (err) {
        console.error('Error setting active semester:', err);
        Alert.alert('Error', 'Server error');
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

                {selectedIds.length > 0 && (
                    <View style={styles.selectAllContainer}>
                        <Checkbox
                        value={selectedIds.length === semsy.length && semsy.length > 0}
                        onValueChange={toggleSelectAll}
                        style={{ marginRight: 20 }}
                        />
                        <Text style={{fontSize: hp('2.2%'),fontWeight:'400'}}>Select All</Text>
                    </View>
                )}

                <FlatList
                    data={semsy}
                    keyExtractor={(item) => String(item.sem_sy_id)}
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.semsyRow}
                            onPress={() => {
                                if (selectedIds.length > 0) {
                                toggleSelection(item.sem_sy_id);
                                }
                            }}
                            onLongPress={() => toggleSelection(item.sem_sy_id)}
                        >
                            {selectedIds.length > 0 && (
                                <Checkbox
                                    value={selectedIds.includes(item.sem_sy_id)}
                                    onValueChange={() => toggleSelection(item.sem_sy_id)}
                                    style={{ marginRight: 20 }}
                                />
                            )}
                            <View style={styles.semsyContainer}>
                                <Text style={styles.semsytext}>{item.sem_sy_semester}</Text>
                                <Text style={styles.semsytext}>SY: {item.sem_sy_school_year}</Text>
                                <Text>Start: {moment(item.sem_sy_start_date).format("MMM DD, YYYY")}</Text>
                                <Text>End:   {moment(item.sem_sy_end_date).format("MMM DD, YYYY")}</Text>
                            </View>

                            {selectedIds.length <= 0 && (
                                <View style={styles.semsyButtonContainer}>
                                    {item.sem_sy_active ? (
                                        <Text style={styles.activeButtonText}>✅ Active</Text>
                                    ) : (
                                        <TouchableOpacity style={styles.setActiveButton} 
                                        onPress={() => handleSetActive(item.sem_sy_id)}>
                                            <Text style={styles.buttonText}>Set as active</Text>
                                        </TouchableOpacity>
                                    )}
                                    <TouchableOpacity style={styles.editButton}
                                        onPress={() => {
                                            setSelectedSemsy(item); // store the current row object
                                            setEditMode(true);
                                            setModalVisible(true);
                                        }}>
                                        <Text style={styles.buttonText}>Edit</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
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

                {selectedIds.length <= 0 && (
                    <TouchableOpacity style={styles.addSemsyButton} 
                        onPress={() => {
                                setEditMode(false);
                                
                                setModalVisible(true)}}>
                        <Text style={styles.addSemsyButtonText}>Add new semester and school year</Text>
                    </TouchableOpacity>
                )}

                {selectedIds.length > 0 && (
                    <View style={styles.deleteContainer}>
                        <TouchableOpacity style={styles.cancelButton} onPress={toggleUnselectAll}>
                            <Text style={styles.cancelButtonText}>Cancel Delete</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteSelected}>
                            <Text style={styles.deleteButtonText}>Delete Selected ({selectedIds.length})</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Add Semester and School Year Modal */}
                <Modal visible={modalVisible} animationType="slide" transparent>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>
                            {editMode ? 'Edit Semester and School Year' : 'Register New Semester and School Year'}
                        </Text>
                        <Formik 
                            enableReinitialize
                            initialValues={{
                                semester: editMode ? selectedSemsy?.sem_sy_semester : '',
                                schoolYear: editMode ? selectedSemsy?.sem_sy_school_year : '',
                                startDate: editMode ? selectedSemsy?.sem_sy_start_date : '',
                                endDate: editMode ? selectedSemsy?.sem_sy_end_date : '',
                            }}
                            validationSchema={AddSemesterSchoolYearSchema} 
                            onSubmit={editMode ? handleEditSemsy : handleAddSemsy}
                            >
                            {({ handleChange, handleBlur, handleSubmit, setFieldValue, values, errors, touched }) => (
                            <View>
                                
                                {/* Role Dropdown */}
                                <Text style={[styles.screenTextInputLabel,{paddingBottom:5}]}>Semester</Text>
                                <View style={styles.pickerWrapper}>
                                <Picker selectedValue={values.semester} onValueChange={(itemValue) => setFieldValue('semester', itemValue)}>
                                    <Picker.Item label="Select Semester..." value="" />
                                    <Picker.Item label="1st Semester" value="1st Semester" />
                                    <Picker.Item label="2nd Semester" value="2nd Semester" />
                                    <Picker.Item label="Summer" value="Summer" />
                                </Picker>
                                </View>
                                {touched.semester && errors.semester && <Text style={styles.error}>{errors.semester}</Text>}

                                <Text style={[styles.screenTextInputLabel,{paddingBottom:5}]}>School Year</Text>
                                <TextInput
                                style={styles.screenTextInput}
                                placeholder='2025-2026'
                                onChangeText={handleChange('schoolYear')}
                                onBlur={handleBlur('schoolYear')}
                                value={values.schoolYear}
                                keyboardType='number-pad'
                                />
                                {touched.schoolYear && errors.schoolYear && <Text style={styles.error}>{errors.schoolYear}</Text>}

                                <Text style={[styles.screenTextInputLabel,{paddingBottom:5}]}>Start Date</Text>
                                <TouchableOpacity onPress={() => setShowStartPicker(true)}>
                                    <TextInput
                                    style={styles.screenTextInput}
                                    placeholder='Select date'
                                    value={values.startDate ? moment(values.startDate).format("MMMM DD, YYYY") : ""}
                                    editable={false}
                                    />
                                </TouchableOpacity>
                                {touched.startDate && errors.startDate && <Text style={styles.error}>{errors.startDate}</Text>}
                                {showStartPicker && (
                                    <DateTimePicker
                                    value={
                                        values.startDate
                                        ? new Date(values.startDate)
                                        : startDate || new Date()
                                    }
                                    mode="date"
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={(e, selectedDate) => {
                                        setShowStartPicker(false);
                                        if (selectedDate){
                                            const formatted = moment(selectedDate).format("YYYY-MM-DD");
                                            setStartDate(selectedDate);
                                            setFieldValue("startDate", formatted);
                                        }
                                    }}
                                    />
                                )}

                                <Text style={[styles.screenTextInputLabel,{paddingBottom:5}]}>End Date</Text>
                                <TouchableOpacity onPress={() => setShowEndPicker(true)}>
                                    <TextInput
                                    style={styles.screenTextInput}
                                    placeholder='Select date'
                                    value={values.endDate ? moment(values.endDate).format("MMMM DD, YYYY") : ""}
                                    editable={false}
                                    />
                                </TouchableOpacity>
                                {touched.endDate && errors.endDate && <Text style={styles.error}>{errors.endDate}</Text>}
                                {showEndPicker && (
                                    <DateTimePicker
                                    value={
                                        values.endDate
                                        ? new Date(values.endDate)
                                        : endDate || new Date()
                                    }
                                    mode="date"
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={(e, selectedDate) => {
                                        setShowEndPicker(false);
                                        if (selectedDate){
                                            const formatted = moment(selectedDate).format("YYYY-MM-DD");
                                            setEndDate(selectedDate);
                                            setFieldValue("endDate", formatted);
                                        }
                                    }}
                                    />
                                )}

                                <View style={styles.buttonContainer}>
                                    <TouchableOpacity style={[styles.button, { backgroundColor: 'grey' }]}
                                    onPress={() => {
                                        setModalVisible(false);
                                        setEditMode(false);
                                        }}>
                                        <Text style={styles.buttonText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                                        <Text style={styles.buttonText}>
                                            {editMode ? 'Save Changes' : 'Register'}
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
    semsyRow:{
        backgroundColor:'#FFF',
        borderRadius: 8,
        paddingVertical: 10,
        paddingLeft: 20,
        paddingRight: 10,
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center'
    },
    semsyContainer:{
        marginRight: wp('2%')
    },
    semsyButtonContainer:{
        flexDirection: 'row'
    },
    semsytext:{
        fontSize: hp('2.2%'),//16px
        fontWeight: '500'
    },
    activeButtonText:{
        color: 'green',
        fontWeight: 'bold',
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 6,
        marginLeft: 5,
    },
    setActiveButton:{
        backgroundColor: 'orange',
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 6,
        marginLeft: 5,
    },
    editButton:{
        backgroundColor: '#602897',
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 6,
        marginLeft: 5,
    },
    buttonText:{
        color: '#FFF'
    },
    selectAllContainer: {
        flexDirection: 'row',
        paddingLeft: 20,
        marginBottom: 10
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
    addSemsyButton:{
        backgroundColor: '#602897',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 5,
        marginVertical: 10,
        height: hp('6.5%'),
    },
    addSemsyButtonText:{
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
    screenTextInputLabel:{
        fontSize: hp('2.2%'),//16px
        textAlign:'left'
    },
    pickerWrapper:{ 
        borderWidth: 1, 
        borderColor: 'grey', 
        borderRadius: 8, 
        marginBottom: 8, 
        height: hp('7.8%'),//56
        paddingLeft: wp('2.5%') //16
    },
});