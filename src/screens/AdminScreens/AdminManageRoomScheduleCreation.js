import React, { useEffect, useState, useCallback } from 'react';
import { useRoute } from "@react-navigation/native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, StatusBar, View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, FlatList, Modal ,Platform } from 'react-native';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import { useFocusEffect } from '@react-navigation/native';
import Checkbox from 'expo-checkbox';
import { Octicons } from '@expo/vector-icons';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from "@react-native-community/datetimepicker";
import moment from "moment";
import { API } from '../../config/Api';
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const ScheduleSchema = Yup.object().shape({
  subject: Yup.string().required("Subject is required"),
  yearSection: Yup.string().required("Year & Section is required"),
  daysSelected: Yup.array().min(1, "Select at least one day"),
  endTime: Yup.date()
    .required("End time is required")
    .test("is-after", "End time must be after start time", function (value) {
      const { startTime } = this.parent;
      return startTime && value > startTime;
    }),
});

export default function AdminManageRoom({ navigation }) {
    const route = useRoute();
    const { roomId, roomName, activeSemester } = route.params || {};

    const [instructors, setInstructors] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [yearSections, setYearSections] = useState([]);

    const [showStartPicker, setShowStartPicker] = useState(false);
    const [showEndPicker, setShowEndPicker] = useState(false);

    const fetchData = async () => {
      try {
        const [ instRes, subRes, ysRes] = await Promise.all([
          fetch(`${API}/users/instructors`),
          fetch(`${API}/subjects`), 
          fetch(`${API}/year-sections`),
        ]);
        // console.log("inst: ",instRes.status);
        // console.log("subj: ",subRes.status);
        // console.log("years: ",ysRes.status);

        setInstructors(await instRes.json());
        setSubjects(await subRes.json());
        setYearSections(await ysRes.json());
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    useEffect(() => {
        fetchData();
        }, []);
    
    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    const handleCreateSched = async (values) => {
        try {
            const payload = {
            room_id: roomId,
            sem_sy_id: activeSemester.sem_sy_id,
            subject_id: values.subject,
            instructor_id: values.instructor,
            year_section_id: values.yearSection,
            schedule_start_time: values.startTime.toTimeString().slice(0, 5),
            schedule_end_time: values.endTime.toTimeString().slice(0, 5),
            days: values.daysSelected,
            };
            console.log(payload);
            const res = await fetch(`${API}/schedules`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
            Alert.alert("Error", data.message || "Failed to save schedule");
            return;
            }

            Alert.alert("Success", "Schedule saved successfully!");
            navigation.goBack();
        } catch (err) {
            console.error("Error saving schedule:", err);
            Alert.alert("Error", "Something went wrong. Please try again.");
        }
    };

    return(
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#602897"/>
            <View style={styles.innerContainer}>
                <View style={styles.headerContainer}>
                    <Text style={styles.roomnameText}>Room: {roomName}</Text>
                    <Text style={styles.semsyText}>{activeSemester.sem_sy_semester}, SY {activeSemester.sem_sy_school_year}</Text>
                </View>

                <View style={styles.contentContainer}>
                    <Formik initialValues={{ instructor: '', subject: '', yearSection: '', daysSelected: [],
                    startTime: new Date(), endTime: new Date(), }} 
                    validationSchema={ScheduleSchema} onSubmit={handleCreateSched}
                    >
                        {({ handleSubmit, values, errors, touched, setFieldValue }) => (
                            <View>

                                {/* Subject */}
                                <View style={styles.subjectContainer}>
                                    <View style={styles.pickerWrapper}>
                                        <Picker selectedValue={values.subject} onValueChange={(itemValue) => setFieldValue('subject', itemValue)}>
                                            <Picker.Item label="Select Subject..." value="" />
                                            {subjects.map((s) => (
                                                <Picker.Item
                                                    key={s.subject_id}
                                                    label={s.subject_code}
                                                    value={s.subject_id}
                                                />
                                            ))}
                                        </Picker>
                                    </View>
                                    <TouchableOpacity style={styles.manageSubjectButton} 
                                    onPress={() => navigation.navigate("AdminManageSubject")}>
                                        <Text style={styles.manageSubjectButtonText}>Manage Subject</Text>
                                    </TouchableOpacity>
                                </View>
                                {touched.subject && errors.subject && <Text style={styles.error}>{errors.subject}</Text>}
                                
                                {/* Year and Section */}
                                <View style={styles.yearSectionContainer}>
                                    <View style={styles.pickerWrapper}>
                                        <Picker selectedValue={values.yearSection} onValueChange={(itemValue) => setFieldValue('yearSection', itemValue)}>
                                            <Picker.Item label="Select Year & Section..." value="" />
                                            {yearSections.map((y) => (
                                                <Picker.Item
                                                    key={y.year_section_id}
                                                    label={y.year_section_name}
                                                    value={y.year_section_id}
                                                />
                                            ))}
                                        </Picker>
                                    </View>
                                    <TouchableOpacity style={styles.manageYearSectionButton}
                                    onPress={() => navigation.navigate("AdminManageYearSection")}>
                                        <Text style={styles.manageYearSectionButtonText}>Manage Year & Section</Text>
                                    </TouchableOpacity>
                                </View>
                                {touched.yearSection && errors.yearSection && <Text style={styles.error}>{errors.yearSection}</Text>}

                                {/* Instructor Picker */}
                                <View style={[styles.pickerWrapper,{width:'100%'}]}>
                                    <Picker selectedValue={values.instructor} onValueChange={(itemValue) => setFieldValue('instructor', itemValue)}>
                                        <Picker.Item label="Select Instructor..." value="" />
                                        {instructors.map((i) => (
                                            <Picker.Item
                                                key={i.instructor_id}
                                                label={i.instructor_name}
                                                value={i.instructor_id}
                                            />
                                        ))}
                                    </Picker>
                                </View>

                                {/* Days */}
                                <Text style={[styles.screenTextInputLabel,{paddingBottom:5}]}>Select Days</Text>
                                <View style={styles.dayContainer}>
                                    {days.map((d) => (
                                        <TouchableOpacity
                                            style={[styles.dayButton, 
                                                values.daysSelected.includes(d) && {backgroundColor:'#602897'}]}
                                            key={d}
                                            onPress={() => {
                                                if(values.daysSelected.includes(d)){
                                                    setFieldValue(
                                                        'daysSelected',
                                                        values.daysSelected.filter((x) => x !== d)
                                                    );
                                                }else{
                                                    setFieldValue('daysSelected', [...values.daysSelected, d]);
                                                }
                                            }}
                                        >
                                            <Text style={{color: values.daysSelected.includes(d) ? '#FFF' : "#333",
                                                fontWeight: 'bold'
                                            }}>
                                                {d}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                                {touched.daysSelected && errors.daysSelected && (
                                    <Text style={styles.error}>{errors.daysSelected}</Text>
                                )}

                                {/* Start Time */}
                                <TouchableOpacity onPress={() => setShowStartPicker(true)}>
                                    <Text style={styles.screenTextInput}>
                                        Start time: {moment(values.startTime).format("hh:mm A")}
                                    </Text>
                                </TouchableOpacity>

                                {showStartPicker && (
                                <DateTimePicker
                                    value={values.startTime || new Date()}
                                    mode="time"
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={(e, selectedDate) => {
                                    setShowStartPicker(false);
                                    if (selectedDate) {
                                        setFieldValue("startTime", selectedDate);
                                    }
                                    }}
                                />
                                )}

                                {/* End Time */}
                                <TouchableOpacity onPress={() => setShowEndPicker(true)}>
                                    <Text style={styles.screenTextInput}>
                                        End time: {moment(values.endTime).format("hh:mm A")}
                                    </Text>
                                </TouchableOpacity>
                                {touched.endTime && errors.endTime && (
                                <Text style={styles.error}>{errors.endTime}</Text>
                                )}

                                {showEndPicker && (
                                <DateTimePicker
                                    value={values.endTime || new Date()}
                                    mode="time"
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={(e, selectedDate) => {
                                    setShowEndPicker(false);
                                    if (selectedDate) {
                                        setFieldValue("endTime", selectedDate);
                                    }
                                    }}
                                />
                                )}
                                <View style={styles.buttonContainer}>
                                    <TouchableOpacity style={[styles.button, { backgroundColor: 'grey' }]}>
                                        <Text style={styles.buttonText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                                        <Text style={styles.buttonText}>Save</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                    </Formik>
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
    },
    innerContainer:{
        flex: 1,
    },
    contentContainer:{
        flex: 1,
        paddingHorizontal: wp('5.5%')//20
    },
    headerContainer:{
      padding: 10,
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#602897',
      marginBottom: 5,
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
    screenTextInputLabel:{
        fontSize: hp('2.2%'),//16px
        textAlign:'left',
        marginTop: 20
    },
    pickerWrapper:{ 
        borderWidth: .5, 
        borderColor: 'grey', 
        borderRadius: 8,  
        height: hp('7.8%'),//56
        paddingLeft: wp('2.5%'), //16,
        width: '70%',
        backgroundColor: '#FFF'
    },
    subjectContainer:{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 3,
        marginBottom: 10,
    },
    manageSubjectButton:{
        backgroundColor: '#602897',
        borderRadius: 8,
        width: '25%',
        height: hp('7.8%'),//56
        justifyContent: 'center'
    },
    manageSubjectButtonText:{
        color: '#FFF',
        fontSize: 12,
        textAlign: 'center'
    },
    yearSectionContainer:{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 3,
        marginBottom: 10,
    },
    manageYearSectionButton:{
        backgroundColor: '#602897',
        borderRadius: 8,
        width: '25%',
        height: hp('7.8%'),//56
        justifyContent: 'center'
    },
    manageYearSectionButtonText:{
        color: '#FFF',
        fontSize: 12,
        textAlign: 'center'
    },
    dayContainer:{
        flexDirection: "row",
        flexWrap: "wrap",
        marginBottom: 5
    },
    dayButton:{
        borderWidth: .5,
        borderColor: "#333",
        borderRadius: 8,
        paddingVertical: 10,
        margin: 5,
        minWidth: 43,
        alignItems: "center",
        backgroundColor: '#FFF'
    },
    screenTextInput:{
        backgroundColor: 'white',
        borderRadius: 8,
        fontSize: hp('2.2%'),
        height: hp('7.8%'),//56
        marginVertical: 3,
        marginBottom: 10,
        color: 'black',
        borderWidth: .5,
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
        marginTop: 10,
        minWidth: 125,
    },
    buttonText:{ 
        color: 'white', 
        textAlign: 'center', 
        fontWeight: 'bold' 
    },
    error:{ 
        color: 'red', 
        fontSize: 12, 
        marginBottom: 10 
    },
});