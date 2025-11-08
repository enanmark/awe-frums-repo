import React, { useEffect, useState, useCallback } from 'react';
import { useRoute } from "@react-navigation/native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, StatusBar, View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, FlatList, Modal } from 'react-native';
import { addDays, format, startOfWeek, endOfWeek, isBefore, isAfter, isSameDay } from "date-fns";
import CalendarTimetable from '../../components/CalendarTimetable';
import ColorMap from '../../components/ColorMap';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import { useFocusEffect } from '@react-navigation/native';
import Checkbox from 'expo-checkbox';
import { Octicons } from '@expo/vector-icons';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { API } from '../../config/Api';

export default function AdminManageRoomDetail({ navigation }) {
  const route = useRoute();
  const { roomId, roomName, activeSemester } = route.params || {};

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  const semesterStart = new Date(activeSemester?.sem_sy_start_date);
  const semesterEnd = new Date(activeSemester?.sem_sy_end_date);

  // const fetchTimetable = async () => {
  //   setLoading(true);
  //   try {
  //     const start = format(weekStart, "yyyy-MM-dd");
  //     const end = format(endOfWeek(weekStart, { weekStartsOn: 1 }), "yyyy-MM-dd");

  //     const res = await fetch(
  //       `${API}/schedules/${roomId}/timetable?weekStart=${start}&weekEnd=${end}`
  //     );
  //     console.log(res.status);
  //     const data = await res.json();
  //     if (res.ok) {
  //       const mapped = [];
  //       Object.keys(data.timetable || {}).forEach((day) => {
  //         data.timetable[day].forEach((s, idx) =>
  //           mapped.push({
  //             id: `${day}-${idx}`,
  //             schedule_id: s.schedule_id,
  //             schedule_date: s.schedule_date,
  //             title: `${s.subject_code}`,
  //             title2: `(${s.year_section})`,
  //             subtitle: s.instructor,
  //             day,
  //             start: hhmm(s.start_time),
  //             end: hhmm(s.end_time),
  //             oid: s.id,
  //             color: getSubjectColor(s.type),
  //             subject_desc: s.subject_desc,
  //             type: s.type,
  //           })
  //         );
  //       });
  //       setEvents(mapped);
  //     } else {
  //       Alert.alert("Error", data.message || "Failed to fetch timetable");
  //     }
  //   } catch (err) {
  //     console.error("Error fetching timetable:", err);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // useEffect(() => {
  //   fetchTimetable();
  // }, [weekStart]);

  // today + current week
  const today = new Date();
  const [weekStart, setWeekStart] = useState(
    startOfWeek(today, { weekStartsOn: 1 })
  );

  // Navigation
  const goNextWeek = () => {
    const nextWeek = addDays(weekStart, 7);
    if (!isAfter(nextWeek, semesterEnd)) setWeekStart(nextWeek);
  };
  const goPrevWeek = () => {
    const prevWeek = addDays(weekStart, -7);
    if (!isBefore(prevWeek, semesterStart)) setWeekStart(prevWeek);
  };

  const isPrevDisabled = isBefore(addDays(weekStart, -7), semesterStart);
  const isNextDisabled = isAfter(addDays(weekStart, 7), semesterEnd);

  return(
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#602897"/>
      <View style={styles.innerContainer}>

        <View style={styles.headerContainer}>
          <Text style={styles.roomnameText}>Room: {roomName}</Text>
          <Text style={styles.semsyText}>{activeSemester.sem_sy_semester}, SY {activeSemester.sem_sy_school_year}</Text>
        </View>

        <View style={styles.navigationContainer}>
          <TouchableOpacity disabled={isPrevDisabled} onPress={goPrevWeek}>
            <Text style={{ color: isPrevDisabled ? "gray" : "#602897" }}>❮ Prev</Text>
          </TouchableOpacity>
          <Text style={{color:'#602897',fontWeight:'400'}}>
            {format(weekStart, "MMM dd")} -{" "}
            {format(endOfWeek(weekStart, { weekStartsOn: 1 }), "MMM dd")}
          </Text>
          <TouchableOpacity disabled={isNextDisabled} onPress={goNextWeek}>
            <Text style={{ color: isNextDisabled ? "gray" : "#602897" }}>Next ❯</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.calendarContainer}>
          <CalendarTimetable
            //events={events}
            startHour={7}
            endHour={17}
            slotMinutes={60}
            weekStart={weekStart}
            highlightDate={today}
            onEventPress={(ev) => setSelectedEvent(ev)}
          />
        </View>

        <TouchableOpacity style={styles.manageScheduleButton}
          onPress={() =>
            navigation.navigate("AdminManageRoomSchedule", {
              roomId,
              roomName,
              activeSemester,
            })}>
          <Text style={styles.manageScheduleButtonText}>Manage Schedule</Text>
        </TouchableOpacity>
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
    navigationContainer:{
      flexDirection: "row", 
      justifyContent: "space-between", 
      marginBottom: 10,
      paddingHorizontal: wp('5.5%'),
    },
    calendarContainer:{
      paddingHorizontal: wp('2.2%')
    },
    manageScheduleButton:{
        backgroundColor: '#602897',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 5,
        marginVertical: 10,
        height: hp('6.5%'),
        marginHorizontal: wp('5.5%'),
    },
    manageScheduleButtonText:{
        fontSize: hp('2.2%'),//16px
        color: '#FFF'
    },
});