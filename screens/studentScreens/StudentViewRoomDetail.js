import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Modal } from "react-native";
import { addDays, format, startOfWeek, endOfWeek, isBefore, isAfter, isSameDay } from "date-fns";
import { useRoute } from "@react-navigation/native";
import CalendarTimetable from "../../others/components/CalendarTimetable";
import { getSubjectColor } from "../../others/components/colorMap";

const hhmm = (t) => (t ? t.slice(0, 5) : "00:00");

export default function StudentViewRoomDetail() {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const route = useRoute();
  const { roomId, roomName, activeSemester } = route.params || {};

  // today + current week
  const today = new Date();
  const [weekStart, setWeekStart] = useState(
    startOfWeek(today, { weekStartsOn: 1 })
  );

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  const semesterStart = new Date(activeSemester?.sem_sy_start_date);
  const semesterEnd = new Date(activeSemester?.sem_sy_end_date);

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      const start = format(weekStart, "yyyy-MM-dd");
      const end = format(endOfWeek(weekStart, { weekStartsOn: 1 }), "yyyy-MM-dd");

      const res = await fetch(
        `${API}/schedules/${roomId}/timetable?weekStart=${start}&weekEnd=${end}`
      );
      const data = await res.json();
      if (res.ok) {
        const mapped = [];
        Object.keys(data.timetable || {}).forEach((day) => {
          data.timetable[day].forEach((s, idx) =>
            mapped.push({
              id: `${day}-${idx}`,
              schedule_id: s.schedule_id,
              schedule_date: s.schedule_date,
              title: `${s.subject_code}`,
              title2: `(${s.year_section})`,
              subtitle: s.instructor,
              day,
              start: hhmm(s.start_time),
              end: hhmm(s.end_time),
              oid: s.id,
              color: getSubjectColor(s.type),
              subject_desc: s.subject_desc,
              type: s.type,
            })
          );
        });
        setEvents(mapped);
      } else {
        Alert.alert("Error", data.message || "Failed to fetch timetable");
      }
    } catch (err) {
      console.error("Error fetching timetable:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, [weekStart]);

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
    <View style={{flex:1,paddingHorizontal:10}}>
      <View style={{flex:1}}>
        <View
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            backgroundColor: "#e8e8e8ff",
            paddingHorizontal: 5,
            height: 40,
            marginBottom: 10,
            borderRadius: 8,
            marginTop:10,
          }}>
            {roomId && <Text>Room name: {roomName}</Text>}
            {activeSemester && (
              <View style={{ marginBottom: 10 }}>
                <Text style={{ fontWeight: "bold" }}>
                  {activeSemester.sem_sy_semester} Semester
                </Text>
                <Text>SY: {activeSemester.sem_sy_school_year}</Text>
              </View>
            )}
          </View>
          {/* Week Nav */}
        <View
          style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 10 }}
        >
          <TouchableOpacity disabled={isPrevDisabled} onPress={goPrevWeek}>
            <Text style={{ color: isPrevDisabled ? "gray" : "blue" }}>⬅ Prev</Text>
          </TouchableOpacity>
          <Text>
            {format(weekStart, "MMM dd")} -{" "}
            {format(endOfWeek(weekStart, { weekStartsOn: 1 }), "MMM dd")}
          </Text>
          <TouchableOpacity disabled={isNextDisabled} onPress={goNextWeek}>
            <Text style={{ color: isNextDisabled ? "gray" : "blue" }}>Next ➡</Text>
          </TouchableOpacity>
        </View>
        {loading ? (
          <ActivityIndicator size={40} color="#6D28D9" />
        ) : (
          <CalendarTimetable
            events={events}
            startHour={7}
            endHour={17}
            slotMinutes={60}
            weekStart={weekStart}
            highlightDate={today} // 🔹 pass today to highlight
            onEventPress={(ev) => setSelectedEvent(ev)}
          />
        )}
        {/* 🔹 Modal */}
        <Modal visible={!!selectedEvent} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              {selectedEvent && (
                <>
                  <Text style={styles.modalTitle}>{selectedEvent.title} {selectedEvent.title2}</Text>
                  <Text>Type: {selectedEvent.type} </Text>
                  <Text>Subject Desc: {selectedEvent.subject_desc}</Text>
                  <Text>Instructor: {selectedEvent.subtitle}</Text>
                  <Text>Date: {selectedEvent.schedule_date 
                    ? format(new Date(selectedEvent.schedule_date), "MMM dd, yyyy") 
                    : "N/A"}
                  </Text>
                  <Text>Time: {selectedEvent.start} - {selectedEvent.end}</Text>
                  

                    <View style={{ flexDirection: "row", marginTop: 20 }}>
                      <TouchableOpacity style={[styles.modalBtn, { backgroundColor: "gray" }]} onPress={() => setSelectedEvent(null)}>
                        <Text style={styles.modalBtnText}>Back</Text>
                      </TouchableOpacity>
                    </View>
                </>
              )}
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.5)",
  justifyContent: "center",
  alignItems: "center",
  },
  modalBox: {
    backgroundColor: "white",
    width: "85%",
    borderRadius: 12,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  modalContent: {
    marginBottom: 20,
  },
  modalLabel: {
    fontWeight: "600",
    fontSize: 14,
    marginTop: 8,
  },
  modalValue: {
    fontSize: 14,
    color: "#374151",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalBtn: {
    flex: 1,
    padding: 12,
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: "center",
  },
  modalBtnText: {
    color: "white",
    fontWeight: "bold",
  },
});