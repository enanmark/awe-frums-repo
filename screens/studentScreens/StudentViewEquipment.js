import React, { useState, useCallback, useEffect,useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { AuthContext } from '../../others/context/AuthContext';
import { jwtDecode } from "jwt-decode";

export default function StudentViewEquipment() {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const { accessToken } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [equipment, setEquipment] = useState([]);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  const [purpose, setPurpose] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  
  const formatTime = (date) => {
    if (!date) return "";
    const h = date.getHours();
    const m = date.getMinutes();
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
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

  // Fetch equipment
  const fetchEquipment = useCallback(async () => {
    try {
      const res = await fetch(`${API}/equipment`);
      if (res.ok) {
        const data = await res.json();
        setEquipment(data);
      }
    } catch (err) {
      console.error("Error fetching equipment:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchEquipment();
    }, [fetchEquipment])
  );

  const handleReserve = async() => {
    if (!startTime || !endTime) {
      alert("Please select both start and end times");
      return;
    }
    // Define allowed range
      const minTime = new Date();
      minTime.setHours(7, 30, 0, 0);  // 07:30 AM
    
      const maxTime = new Date();
      maxTime.setHours(17, 0, 0, 0); // 05:00 PM
    
      // Validate time range
      if (startTime < minTime || endTime > maxTime) {
        Alert.alert("Invalid Time", "Reservations are only allowed from 07:30 AM to 5:00 PM.");
        return;
      }
    
      if (endTime <= startTime) {
        Alert.alert("Invalid Time", "End time must be after start time.");
        return;
      }

    try {
        const res = await fetch(`${API}/equipment-reservations`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            equipment_id: selectedEquipment?.equipment_id,
            user_id: userId,
            purpose,
            start_time: startTime.toTimeString().slice(0, 5),
            end_time: endTime.toTimeString().slice(0, 5),
          }),
        });
    
        const data = await res.json();
        if (res.ok) {
          Alert.alert("Success", "Equipment reserved successfully.");
          setModalVisible(false);
          resetForm();
          fetchEquipment();
        } else {
          Alert.alert("Error", data.message || "Reservation failed.");
        }
      } catch (err) {
        console.error("Error reserving equipment:", err);
        Alert.alert("Error", "Server error while reserving equipment.");
      }
  };

  const resetForm = () => {
    setSelectedEquipment(null);
    setPurpose("");
    setStartTime(null);
    setEndTime(null);
  };

  return(
    <View style={{flex:1,paddingHorizontal:15}}>
      <View style={{flex:1}}>
        {loading ? (
          <ActivityIndicator size={40} color="#6D28D9" />
        ) : (
          <FlatList
            data={equipment}
            keyExtractor={(item) => String(item.equipment_id)}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "bold" }}>{item.equipment_name}</Text>
                  <Text>{item.equipment_desc}</Text>
                  <Text>Status: {item.equipment_status}</Text>
                  <Text>Category: {item.category_name || "Uncategorized"}</Text>
                </View>

                {item.equipment_status === "available" &&(
                  <TouchableOpacity
                    style={[styles.smallBtn, { backgroundColor: "#6D28D9" }]}
                    onPress={() => {
                      setSelectedEquipment(item);
                      setModalVisible(true);
                    }}
                  >
                    <Text style={styles.btnText}>Request Reserve</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
            ListEmptyComponent={
              <Text style={{ padding: 10, color: "#9CA3Af" }}>
                No equipment yet.
              </Text>
            }
          />
        )}

        {/* Modal */}
        <Modal visible={modalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Reserve Equipment</Text>

              {selectedEquipment && (
                <View style={{ marginBottom: 5 }}>
                  <Text style={styles.modalText}>Name: {selectedEquipment.equipment_name}</Text>
                  <Text style={styles.modalText}>Desc: {selectedEquipment.equipment_desc}</Text>
                  <Text style={styles.modalText}>Status: {selectedEquipment.equipment_status}</Text>
                </View>
              )}

              {/* Purpose input */}
              <TextInput
                placeholder="Purpose"
                value={purpose}
                onChangeText={setPurpose}
                style={styles.input}
              />

              {/* Start Time */}
              <TouchableOpacity
                onPress={() => setShowStartPicker(true)}
                style={styles.inputTime}
              >
                <Text>Start Time: {formatTime(startTime)}</Text>
              </TouchableOpacity>
              {showStartPicker && (
                <DateTimePicker
                  value={startTime || new Date()}
                  mode="time"
                  onChange={(e, date) => {
                    setShowStartPicker(false);
                    if (date) setStartTime(date);
                  }}
                />
              )}

              {/* End Time */}
              <TouchableOpacity
                onPress={() => setShowEndPicker(true)}
                style={styles.inputTime}
              >
                <Text>End Time: {formatTime(endTime)}</Text>
              </TouchableOpacity>
              {showEndPicker && (
                <DateTimePicker
                  value={endTime || new Date()}
                  mode="time"
                  onChange={(e, date) => {
                    setShowEndPicker(false);
                    if (date) setEndTime(date);
                  }}
                />
              )}

              {/* Buttons */}
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: "#6D28D9" }]}
                  onPress={handleReserve}
                >
                  <Text style={styles.btnText}>Request Reserve</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: "gray" }]}
                  onPress={() => {
                    setModalVisible(false);
                    resetForm();
                  }}
                >
                  <Text style={styles.btnText}>Cancel</Text>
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#9CA3Af",
    marginVertical: 5,
  },
  addBtn: {
    backgroundColor: "#9CA3Af",
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  deleteBtn: {
    backgroundColor: "red",
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  btnText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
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
  modalText: {
    fontSize: 15,
    borderWidth:1,
    borderColor: "#ccc",
    marginVertical:5,
    padding: 10,
    borderRadius: 8,

  },
  inputTime: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  label: { marginTop: 10, marginBottom: 5, fontWeight: "bold" },
  modalActions: { flexDirection: "row", justifyContent: "space-between" },
  btn: {
    flex: 1,
    padding: 12,
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: "center",
  },
});
