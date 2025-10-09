import React, { useState, useEffect, useCallback, useContext } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Modal, TextInput } from "react-native";
import { addDays, format, startOfWeek, endOfWeek, isBefore, isAfter, isSameDay } from "date-fns";
import { useRoute } from "@react-navigation/native";
import DateTimePicker from "@react-native-community/datetimepicker";
import CalendarTimetable from "../../others/components/CalendarTimetable";
import { getSubjectColor } from "../../others/components/colorMap";
import { AuthContext } from '../../others/context/AuthContext';
import { jwtDecode } from "jwt-decode";
import { API } from '../../others/config/Api';
const hhmm = (t) => (t ? t.slice(0, 5) : "00:00");

export default function FacultyViewRoomDetail() {
  const route = useRoute();
  const { roomId, roomName } = route.params || {};

  // today + current week
  const today = new Date();
  const [weekStart, setWeekStart] = useState(
    startOfWeek(today, { weekStartsOn: 1 })
  );

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [faculty, setFaculty] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const { accessToken } = useContext(AuthContext);

  // 🔹 Reserve Room Modal states
  const [reserveModalVisible, setReserveModalVisible] = useState(false);
  // inside your component
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // handlers
  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setReserveData({
        ...reserveData,
        date: selectedDate.toISOString().split("T")[0], // YYYY-MM-DD
      });
    }
  };

  const handleStartChange = (event, selectedDate) => {
    setShowStartPicker(false);
    if (selectedDate) {
      const time = selectedDate.toTimeString().slice(0, 5); // HH:MM
      setReserveData({ ...reserveData, start_time: time });
    }
  };

  const handleEndChange = (event, selectedDate) => {
    setShowEndPicker(false);
    if (selectedDate) {
      const time = selectedDate.toTimeString().slice(0, 5); // HH:MM
      setReserveData({ ...reserveData, end_time: time });
    }
  };

  const [reserveData, setReserveData] = useState({
    date: "",
    start_time: "",
    end_time: "",
    subject: "",
    year_section: "",
  });

  const semesterStart = new Date(activeSemester?.sem_sy_start_date);
  const semesterEnd = new Date(activeSemester?.sem_sy_end_date);

  let userId = null;
    if(accessToken){
      try {
            const decoded = jwtDecode(accessToken);
            userId = decoded.user_id;
          } catch (err) {
            console.error("JWT decode error:", err);
          }
    }

    const [activeSemester, setActiveSemester] = useState(null);

const fetchActiveSemester = async () => {
  try {
    const res = await fetch(`${API}/semesters/now`);
    if (res.ok) {
      const data = await res.json();
      setActiveSemester(data);
    } else {
      console.error("Failed to fetch active semester");
    }
  } catch (err) {
    console.error("Error fetching active semester:", err);
  }
};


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
  const fetchFaculty = useCallback(async () => {
      try {
        const res = await fetch(`${API}/instructor-schedule/${userId}`);
        if (res.ok) {
          const data = await res.json();
          console.log(data);
          setFaculty(data);
        } 
      } catch (err) {
        console.error("Error fetching faculty:", err);
      } finally {
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    fetchActiveSemester();
    fetchTimetable();
    fetchFaculty();
  }, [weekStart]);

  const handleMakeAvailable = async () => {
    try {
      const res = await fetch(
        `${API}/schedules/${selectedEvent.oid}/occurrence`,
        { method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
          user_id: userId,
        }),
         }
      );
      const data = await res.json();
      if (res.ok) {
        Alert.alert("Success", data.message || "Schedule removed for this date.");
        setSelectedEvent(null);
        fetchTimetable();
      } else {
        Alert.alert("Error", data.message || "Failed to remove schedule.");
      }
    } catch (err) {
      console.error("Error removing occurrence:", err);
      Alert.alert("Error", "Server error while updating schedule.");
    }
  };

  const handleRemove = async () => {
    try {
      const res = await fetch(
        `${API}/room-reservations/${selectedEvent.oid}/cancel`,
        { method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
          user_id: userId,
        }),
         }
      );
      const data = await res.json();
      if (res.ok) {
        Alert.alert("Success", data.message || `Reservation ${action}d`);
        setSelectedEvent(null);
        fetchTimetable();
      } else {
        Alert.alert("Error", data.message || `Failed to ${action} reservation`);
      }
    } catch (err) {
      console.error(`Error ${action} reservation:`, err);
            Alert.alert("Error", `Could not ${action} reservation`);
    }
  };
  // 🔹 Handle Room Reservation
  const handleReserveRoom = async () => {
    if (!reserveData.date || !reserveData.start_time || !reserveData.end_time || !reserveData.subject || !reserveData.year_section) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }
    try {
      const res = await fetch(`${API}/room-reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          room_id: roomId,
          user_id: userId,
          ...reserveData,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        Alert.alert("Success", data.message || "Room reserved successfully!");
        setReserveModalVisible(false);
        setReserveData({ date: "", start_time: "", end_time: "", subject: "", year_section: "" });
        // refresh timetable
        fetchTimetable();
      } else {
        Alert.alert("Error", data.message || "Failed to reserve room.");
      }
    } catch (err) {
      console.error("Error reserving room:", err);
      Alert.alert("Error", "Server error while reserving room.");
    }
  };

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

  if (!activeSemester) {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size="large" color="#6D28D9" />
    </View>
  );
}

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
            marginTop:5,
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

                  {selectedEvent.subtitle !== faculty.instructor_name && (
                    <TouchableOpacity style={{ backgroundColor: "gray",padding:12,borderRadius:8,marginTop:20 }} onPress={() => setSelectedEvent(null)}>
                        <Text style={styles.modalBtnText}>Back</Text>
                      </TouchableOpacity>
                  )}
                  {selectedEvent.type === "schedule" && 
                  selectedEvent.subtitle === faculty.instructor_name && (
                    <View style={{ flexDirection: "row", marginTop: 20 }}>
                      <TouchableOpacity style={[styles.modalBtn, { backgroundColor: "green" }]} onPress={handleMakeAvailable}>
                        <Text style={styles.modalBtnText}>Make Available</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.modalBtn, { backgroundColor: "gray" }]} onPress={() => setSelectedEvent(null)}>
                        <Text style={styles.modalBtnText}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {selectedEvent.type === "reservation" &&
                  selectedEvent.subtitle === faculty.instructor_name && (
                    <View style={{ flexDirection: "row", marginTop: 20 }}>
                      <TouchableOpacity style={[styles.modalBtn, { backgroundColor: "green" }]} onPress={handleRemove}>
                        <Text style={styles.modalBtnText}>Remove</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.modalBtn, { backgroundColor: "gray" }]} onPress={() => setSelectedEvent(null)}>
                        <Text style={styles.modalBtnText}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </>
              )}
            </View>
          </View>
        </Modal>
        {/* Room Schedule Button */}
        <TouchableOpacity style={styles.btn} onPress={() => setReserveModalVisible(true)}>
          <Text style={styles.btnText}>Reserve Room</Text>
        </TouchableOpacity>
        {/* 🔹 Reserve Room Modal */}
      <Modal visible={reserveModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Reserve Room</Text>

            {/* Date Picker */}
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowDatePicker(true)}
            >
              <Text>{reserveData.date || "Select Date"}</Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={new Date()}
                mode="date"
                display="default"
                onChange={handleDateChange}
              />
            )}

            {/* Start Time Picker */}
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowStartPicker(true)}
            >
              <Text>{reserveData.start_time || "Select Start Time"}</Text>
            </TouchableOpacity>
            {showStartPicker && (
              <DateTimePicker
                value={new Date()}
                mode="time"
                display="default"
                onChange={handleStartChange}
              />
            )}

            {/* End Time Picker */}
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowEndPicker(true)}
            >
              <Text>{reserveData.end_time || "Select End Time"}</Text>
            </TouchableOpacity>
            {showEndPicker && (
              <DateTimePicker
                value={new Date()}
                mode="time"
                display="default"
                onChange={handleEndChange}
              />
            )}
            <TextInput
              placeholder="Subject"
              style={styles.input}
              value={reserveData.subject}
              onChangeText={(text) => setReserveData({ ...reserveData, subject: text })}
            />
            <TextInput
              placeholder="Year & Section"
              style={styles.input}
              value={reserveData.year_section}
              onChangeText={(text) => setReserveData({ ...reserveData, year_section: text })}
            />

            <View style={{ flexDirection: "row", marginTop: 20 }}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: "green" }]} onPress={handleReserveRoom}>
                <Text style={styles.modalBtnText}>Confirm</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: "red" }]} onPress={() => setReserveModalVisible(false)}>
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  btn: {
    backgroundColor: "#9CA3Af",
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  btnText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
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
    textAlign:'center'
  },
  input: {
    borderWidth: 1,
    borderColor: "#9CA3Af",
    borderRadius: 6,
    padding: 10,
    marginVertical: 5,
  },
});