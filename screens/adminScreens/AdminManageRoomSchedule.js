import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Modal, ScrollView, TextInput, FlatList } from "react-native";
import { useRoute } from "@react-navigation/native";
import Checkbox from "expo-checkbox";

export default function AdminManageRoomSchedule({ navigation }) {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const route = useRoute();
  const { roomId, roomName, activeSemester } = route.params || {};

  const [loading, setLoading] = useState(false);
  const [schedules, setSchedules] = useState([]);
  const [selectedSchedules, setSelectedSchedules] = useState([]);

  const fTime = (timeStr) => {
  const [hour, minute] = timeStr.split(":");
  let h = parseInt(hour, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${minute} ${ampm}`;
};

  // Fetch schedules
  const fetchTimetable = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/schedules/room/${roomId}`);
      const data = await res.json();
      if (res.ok) {
        setSchedules(data);
      } else {
        Alert.alert("Error", data.message || "Failed to fetch schedules");
      }
    } catch (err) {
      console.error("Error fetching schedules:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, []);

  // Delete selected
  const handleDeleteSelected = () => {
    if (selectedSchedules.length === 0) {
      Alert.alert("No selection", "Please select at least one schedule.");
      return;
    }
    Alert.alert(
      "Confirm Delete",
      `Are you sure you want to delete ${selectedSchedules.length} schedule(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(
                `${API}/schedules?ids=${selectedSchedules.join(",")}`,
                { method: "DELETE" }
              );
              const data = await res.json();
              if (res.ok) {
                Alert.alert("Deleted", data.message);
                setSelectedSchedules([]);
                fetchTimetable();
              } else {
                Alert.alert("Error", data.message || "Failed to delete schedules");
              }
            } catch (err) {
              console.error(err);
              Alert.alert("Error", "Server error while deleting schedules");
            }
          },
        },
      ]
    );
  };

  const toggleSelection = (id) => {
    if (selectedSchedules.includes(id)) {
      setSelectedSchedules(selectedSchedules.filter((s) => s !== id));
    } else {
      setSelectedSchedules([...selectedSchedules, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedSchedules.length === schedules.length) {
      setSelectedSchedules([]);
    } else {
      setSelectedSchedules(schedules.map((s) => s.schedule_id));
    }
  };

  return(
    <View style={{flex:1,paddingHorizontal:10}}>
        <View style={{flex:1}}>
            <View
            style={{
                flexDirection: "row",
                justifyContent: "space-between",
                borderWidth: 1,
                borderColor: "#9CA3Af",
                paddingHorizontal: 5,
                height: 40,
                marginBottom: 5,
                marginTop:10
            }}
            >
            {roomName && <Text>Room name: <Text style={{fontWeight:'bold'}}>{roomName}</Text> </Text>}
            {activeSemester && (
                <View>
                <Text style={{ fontWeight: "bold" }}>{activeSemester.sem_sy_semester} Semester</Text>
                <Text>SY: {activeSemester.sem_sy_school_year}</Text>
                </View>
            )}
            </View>
            {/* Bulk delete + select all */}
            {selectedSchedules.length > 0 && (
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10, marginLeft: 10 }}>
                <Checkbox
                    value={selectedSchedules.length === schedules.length && schedules.length > 0}
                    onValueChange={toggleSelectAll}
                    style={{ marginRight: 10 }}
                />
                <Text>Select All</Text>
                </View>
            )}

            {/* Schedule list */}
            {loading ? (
            <ActivityIndicator size={40} color="#6D28D9" />
            ) : (
            <FlatList
                data={schedules}
                keyExtractor={(item) => item.schedule_id.toString()}//String(item.id)}
                renderItem={({ item }) => (
                <TouchableOpacity
                    onLongPress={() => toggleSelection(item.schedule_id)}
                    style={styles.scheduleRow}
                >
                    {selectedSchedules.length > 0 && (
                    <Checkbox
                        value={selectedSchedules.includes(item.schedule_id)}
                        onValueChange={() => toggleSelection(item.schedule_id)}
                        style={{ marginRight: 10 }}
                    />
                    )}
                    <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: "bold" }}>
                        Subject Code: {item.subject} ({item.year_section})
                    </Text>
                    <Text>Instructor: {item.instructor}</Text>
                    <Text>
                        Day/s: {item.days?.join(", ")}
                    </Text>
                    <Text>
                        Time: {fTime(item.schedule_start_time)} - {fTime(item.schedule_end_time)}
                    </Text>
                    </View>
                    <TouchableOpacity style={{backgroundColor:'#9CA3Af',paddingVertical:5,
                      paddingHorizontal: 10,borderRadius:8}}>
                      <Text style={{color:'white'}}>Edit</Text>
                    </TouchableOpacity>
                </TouchableOpacity>
                )}
                ListEmptyComponent={
                <Text style={{ padding: 10, color: "#9CA3Af" }}>No schedules yet.</Text>
                }
            />
            )}

            {selectedSchedules.length > 0 && (
              <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteSelected}>
              <Text style={styles.btnText}>
                  Delete Selected ({selectedSchedules.length})
              </Text>
              </TouchableOpacity>
            )}
            {/* Add Schedule Button */}
            {selectedSchedules.length <= 0 && (
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() =>
                  navigation.navigate("AdminManageRoomScheduleCreation", {
                    roomId,
                    roomName,
                    activeSemester,
                  })
                }
              >
                <Text style={styles.btnText}>Add Schedule</Text>
              </TouchableOpacity>
            )}
        </View>
    </View>
  );
};
const styles = StyleSheet.create({
  addBtn: {
    backgroundColor: "#9CA3Af",
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  btnText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  deleteBtn: {
    backgroundColor: "red",
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  scheduleRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#9CA3Af",
    marginVertical: 5,
  },
});