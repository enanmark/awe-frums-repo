import React, { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  StyleSheet,
  Text,
  ActivityIndicator,
  Alert,
} from "react-native";
import Checkbox from "expo-checkbox";

export default function AdminManageRoom({ navigation }) {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [rooms, setRooms] = useState([]);
  const [activeSemester, setActiveSemester] = useState(null);
  const [loading, setLoading] = useState(true);

  // Room modal
  const [modalVisible, setModalVisible] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [roomDesc, setRoomDesc] = useState("");
  const [editingRoom, setEditingRoom] = useState(null);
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
  // Save or update room
  const handleSaveRoom = async () => {
    if (!roomName.trim() || !roomDesc.trim()) {
      Alert.alert("Error", "Please enter room name & description.");
      return;
    }
    try {
      const url = editingRoom
        ? `${API}/rooms/${editingRoom.room_id}`
        : `${API}/rooms`;
      const method = editingRoom ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: roomName, description: roomDesc }),
      });
      const data = await res.json();

      if (res.ok) {
        Alert.alert("Success", data.message);
        setRoomName("");
        setRoomDesc("");
        setEditingRoom(null);
        setModalVisible(false);
        fetchRoomsAndSemester();
      } else {
        Alert.alert("Error", data.message || "Failed to save room");
      }
    } catch (err) {
      console.error("Error saving room:", err);
      Alert.alert("Error", "Server error while saving room");
    }
  };
  // Toggle single selection
  const toggleSelection = (roomId) => {
    if (selectedRooms.includes(roomId)) {
      setSelectedRooms(selectedRooms.filter((id) => id !== roomId));
    } else {
      setSelectedRooms([...selectedRooms, roomId]);
    }
  };

  // Select all
  const toggleSelectAll = () => {
    if (selectedRooms.length === rooms.length) {
      setSelectedRooms([]);
    } else {
      setSelectedRooms(rooms.map((r) => r.room_id));
    }
  };

  // Bulk delete
  const handleDeleteSelected = () => {
    if (selectedRooms.length === 0) {
      Alert.alert("No selection", "Please select at least one room.");
      return;
    }

    Alert.alert(
      "Confirm Delete",
      `Are you sure you want to delete ${selectedRooms.length} room(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(
                `${API}/rooms?ids=${selectedRooms.join(",")}`,
                { method: "DELETE" }
              );
              const data = await res.json();
              if (res.ok) {
                Alert.alert("Deleted", data.message);
                setSelectedRooms([]);
                fetchRoomsAndSemester();
              } else {
                Alert.alert("Error", data.message || "Failed to delete rooms");
              }
            } catch (err) {
              console.error(err);
              Alert.alert("Error", "Server error while deleting rooms");
            }
          },
        },
      ]
    );
  };
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size={80} color="#6D28D9" />
      </View>
    );
  }
  return(
    <>
        <TouchableOpacity
        onPress={() => navigation.navigate("AdminManageSemesterAndSchoolYear")}
        style={[styles.primaryBtn,{position:'absolute',top:-70,right:25,zIndex:1,backgroundColor:'transparent',borderWidth:1,borderColor:'white',padding:5}]}
      >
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
      </TouchableOpacity>
      <View style={{flex: 1,paddingHorizontal:15}}>
        <View style={{flex:1}}>
          {selectedRooms.length > 0 && (
            <View style={{ flexDirection: "row", marginBottom: 5,marginTop:10, marginLeft: 10 }}>
                <Checkbox
                  value={
                    selectedRooms.length === rooms.length && rooms.length > 0
                  }
                  onValueChange={toggleSelectAll}
                  style={{ marginRight: 10 }}
                />
                <Text>Select All</Text>
              </View>
          )}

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
                    navigation.navigate("AdminManageRoomDetail", {
                      roomId: item.room_id,
                      roomName: item.room_name,
                      activeSemester,
                    });
                  }
                }}
                onLongPress={() => toggleSelection(item.room_id)}
                style={styles.roomRow}
              >
                {selectedRooms.length > 0 && (
                  <Checkbox
                    value={selectedRooms.includes(item.room_id)}
                    onValueChange={() => toggleSelection(item.room_id)}
                    style={{ marginRight: 10 }}
                  />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "bold" }}>{item.room_name}</Text>
                  <Text>{item.room_desc}</Text>
                </View>
                {/* Edit button only visible when not in multi-select mode */}
                {selectedRooms.length === 0 && (
                  <TouchableOpacity
                    style={[styles.smallBtn, { backgroundColor: "#6D28D9" }]}
                    onPress={() => {
                      setEditingRoom(item);
                      setRoomName(item.room_name);
                      setRoomDesc(item.room_desc);
                      setModalVisible(true);
                    }}
                  >
                    <Text style={styles.btnText}>Edit</Text>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={{ padding: 10, color: "#9CA3Af" }}>No rooms yet.</Text>
            }
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />

            {selectedRooms.length > 0 && (
                <TouchableOpacity
                style={styles.deleteBtn}
                onPress={handleDeleteSelected}
              >
                <Text style={styles.btnText}>
                  Delete Selected ({selectedRooms.length})
                </Text>
              </TouchableOpacity>
            )}
            {selectedRooms.length <= 0 && (
                <TouchableOpacity
                    onPress={() => {
                        setEditingRoom(null);
                        setRoomName("");
                        setRoomDesc("");
                        setModalVisible(true);
                    }}
                    style={styles.primaryBtn}
                    >
                    <Text style={styles.btnText}>Add Room</Text>
                </TouchableOpacity>
            )}
            
          {/* Room Modal */}
          <Modal visible={modalVisible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContainer}>
                <Text style={styles.modalTitle}>
                  {editingRoom ? "Edit Room" : "Add Room"}
                </Text>
                <TextInput
                  placeholder="Room Name"
                  value={roomName}
                  onChangeText={setRoomName}
                  style={styles.input}
                />
                <TextInput
                  placeholder="Description (e.g., ICT Lab, Com Lab)"
                  value={roomDesc}
                  onChangeText={setRoomDesc}
                  style={styles.input}
                />
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.btn, { backgroundColor: "#6D28D9" }]}
                    onPress={handleSaveRoom}
                  >
                    <Text style={styles.btnText}>
                      {editingRoom ? "Update" : "Save"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btn, { backgroundColor: "gray" }]}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.btnText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </View>
    </>
  );
};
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