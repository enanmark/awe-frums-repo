import React, { useState, useCallback, useContext } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Text,
  ActivityIndicator,
  Alert,
} from "react-native";
import { AuthContext } from '../../others/context/AuthContext';
import { jwtDecode } from "jwt-decode";

export default function FacultyViewSchedule({ navigation }) {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [rooms, setRooms] = useState([]);
  const [activeSemester, setActiveSemester] = useState(null);
  const [loading, setLoading] = useState(true);
  const { accessToken } = useContext(AuthContext);
  const [refreshing, setRefreshing] = useState(false);

  // Selection
  const [selectedRooms, setSelectedRooms] = useState([]);

  const fTime = (timeStr) => {
  const [hour, minute] = timeStr.split(":");
  let h = parseInt(hour, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${minute} ${ampm}`;
};

  let userId = null;
      if(accessToken){
        try {
              const decoded = jwtDecode(accessToken);
              userId = decoded.user_id;
            } catch (err) {
              console.error("JWT decode error:", err);
            }
      }

  const handleRefresh = async () => {
  setRefreshing(true);
  await fetchScheduleAndSemester();
  setRefreshing(false);
};

  const fetchScheduleAndSemester = useCallback(async () => {
    try {
      const semRes = await fetch(`${API}/semesters/now`);
      if (semRes.ok) {
        const semData = await semRes.json();
        setActiveSemester(semData);
      } else {
        setActiveSemester(null);
      }
      const schedRes = await fetch(`${API}/schedules/${userId}`);
      if (schedRes.ok) {
        const fetched = await schedRes.json();
        setRooms(fetched);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  }, [fetch]);

  useFocusEffect(
    useCallback(() => {
      fetchScheduleAndSemester();
    }, [fetchScheduleAndSemester])
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size={50} color="#6D28D9" />
      </View>
    );
  }

  return (
    <>
      <View style={[styles.primaryBtn,{position:'absolute',top:-70,right:25,
        zIndex:1,backgroundColor:'transparent',borderWidth:1,borderColor:'white',
        padding:5}]}>
        {activeSemester && activeSemester.sem_sy_semester && activeSemester.sem_sy_school_year ? (
        <>
            <Text style={{ color: 'white', fontSize: 12 }}>
            {activeSemester.sem_sy_semester} Semester
            </Text>
            <Text style={{ color: 'white', fontSize: 12 }}>
            SY: {activeSemester.sem_sy_school_year}
            </Text>
        </>
        ) : (
        <>
            <Text style={{ color: 'white', fontSize: 12,width:'100%' }}>Set  Semester</Text>
        <Text style={{ color: 'white', fontSize: 12,width:'100%' }}>& School Year</Text>
        </>
        )}
      </View>
      <View style={{flex:1,paddingHorizontal:15}}>
        <View style={{flex:1}}>
          {/* List of Rooms */}
          <View style={styles.listHeader}>
            <Text style={{ color: "white" }}>My Schedule</Text>
          </View>

          <FlatList
            data={rooms}
            keyExtractor={(item) => item.schedule_id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => {
                  
                    navigation.navigate("FacultyViewRoomDetail", {
                      roomId: item.room_id,
                      roomName: item.room,
                    });
                  }
                }
                style={styles.roomRow}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "bold" }}>
                      Subject Code: {item.subject} ({item.year_section})
                  </Text>
                  <Text>
                      Day/s: {item.days?.join(", ")}
                  </Text>
                  <Text>
                      Time: {fTime(item.schedule_start_time)} - {fTime(item.schedule_end_time)}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={{ padding: 10, color: "#9CA3Af" }}>No schedule yet.</Text>
            }
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  primaryBtn: {
    backgroundColor: "#9CA3Af",
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  btnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
  listHeader: {
    backgroundColor: "#9CA3Af",
    width: "100%",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    marginTop: 10,
  },
  roomRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#9CA3Af",
    marginVertical: 5,
  },
  smallBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginLeft: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "white",
    width: "90%",
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 15 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  modalActions: { flexDirection: "row", justifyContent: "space-between" },
  btn: {
    flex: 1,
    padding: 12,
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: "center",
  },
  deleteBtn: {
    backgroundColor: "red",
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
});
