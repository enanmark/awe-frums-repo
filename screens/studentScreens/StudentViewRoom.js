import React, { useState, useCallback } from "react";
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

export default function StudentViewRoom({ navigation }) {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [rooms, setRooms] = useState([]);
  const [activeSemester, setActiveSemester] = useState(null);
  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  // Selection
  const [selectedRooms, setSelectedRooms] = useState([]);

  const handleRefresh = async () => {
  setRefreshing(true);
  await fetchRoomsAndSemester();
  setRefreshing(false);
};

  const fetchRoomsAndSemester = useCallback(async () => {
    try {
      const semRes = await fetch(`${API}/semesters/now`);
      if (semRes.ok) {
        const semData = await semRes.json();
        setActiveSemester(semData);
      } else {
        setActiveSemester(null);
      }

      const roomRes = await fetch(`${API}/rooms`);
      if (roomRes.ok) {
        const fetched = await roomRes.json();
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
      fetchRoomsAndSemester();
    }, [fetchRoomsAndSemester])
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
            <Text style={{ color: "white" }}>List of Rooms</Text>
          </View>

          <FlatList
            data={rooms}
            keyExtractor={(item) => String(item.room_id)}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => {
                  if (selectedRooms.length > 0) {
                    toggleSelection(item.room_id);
                  } else {
                    navigation.navigate("StudentViewRoomDetail", {
                      roomId: item.room_id,
                      roomName: item.room_name,
                      activeSemester,
                    });
                  }
                }}
                style={styles.roomRow}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "bold" }}>{item.room_name}</Text>
                  <Text>{item.room_desc}</Text>
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={{ padding: 10, color: "#9CA3Af" }}>No rooms yet.</Text>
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
