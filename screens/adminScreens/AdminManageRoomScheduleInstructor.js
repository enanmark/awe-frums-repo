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

export default function AdminManageRoomScheduleInstructor() {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [instructorName, setInstructorName] = useState("");
  const [editingInstructor, setEditingInstructor] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Selection
  const [selectedInstructors, setSelectedInstructors] = useState([]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchInstructors();
    setRefreshing(false);
  };

  const fetchInstructors = useCallback(async () => {
    try {
      const res = await fetch(`${API}/instructors`);
      if (res.ok) {
        const data = await res.json();
        setInstructors(data);
      } else {
        setInstructors([]);
      }
    } catch (err) {
      console.error("Error fetching instructors:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchInstructors();
    }, [fetchInstructors])
  );

  // Save or update instructor
  const handleSaveInstructor = async () => {
    if (!instructorName.trim()) {
      Alert.alert("Error", "Please enter instructor name.");
      return;
    }
    try {
      const url = editingInstructor
        ? `${API}/instructors/${editingInstructor.instructor_id}`
        : `${API}/instructors`;
      const method = editingInstructor ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instructor_name: instructorName }),
      });
      const data = await res.json();

      if (res.ok) {
        Alert.alert("Success", data.message);
        setInstructorName("");
        setEditingInstructor(null);
        setModalVisible(false);
        fetchInstructors();
      } else {
        Alert.alert("Error", data.message || "Failed to save instructor");
      }
    } catch (err) {
      console.error("Error saving instructor:", err);
      Alert.alert("Error", "Server error while saving instructor");
    }
  };

  // Toggle single selection
  const toggleSelection = (instructorId) => {
    if (selectedInstructors.includes(instructorId)) {
      setSelectedInstructors(
        selectedInstructors.filter((id) => id !== instructorId)
      );
    } else {
      setSelectedInstructors([...selectedInstructors, instructorId]);
    }
  };

  // Select all
  const toggleSelectAll = () => {
    if (selectedInstructors.length === instructors.length) {
      setSelectedInstructors([]);
    } else {
      setSelectedInstructors(instructors.map((i) => i.instructor_id));
    }
  };

  // Bulk delete
  const handleDeleteSelected = () => {
    if (selectedInstructors.length === 0) {
      Alert.alert("No selection", "Please select at least one instructor.");
      return;
    }

    Alert.alert(
      "Confirm Delete",
      `Are you sure you want to delete ${selectedInstructors.length} instructor(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(
                `${API}/instructors?ids=${selectedInstructors.join(",")}`,
                { method: "DELETE" }
              );
              const data = await res.json();
              if (res.ok) {
                Alert.alert("Deleted", data.message);
                setSelectedInstructors([]);
                fetchInstructors();
              } else {
                Alert.alert(
                  "Error",
                  data.message || "Failed to delete instructors"
                );
              }
            } catch (err) {
              console.error(err);
              Alert.alert("Error", "Server error while deleting instructors");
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

  return (
    <View style={{ flex: 1, paddingHorizontal: 15 }}>
      <View style={{ flex: 1 }}>
        {selectedInstructors.length > 0 && (
          <View
            style={{
              flexDirection: "row",
              marginBottom: 5,
              marginTop: 10,
              marginLeft: 10,
            }}
          >
            <Checkbox
              value={
                selectedInstructors.length === instructors.length &&
                instructors.length > 0
              }
              onValueChange={toggleSelectAll}
              style={{ marginRight: 10 }}
            />
            <Text>Select All</Text>
          </View>
        )}

        {/* List of Instructors */}
        <View style={styles.listHeader}>
          <Text style={{ color: "white" }}>List of Instructors</Text>
        </View>

        <FlatList
          data={instructors}
          keyExtractor={(item) => String(item.instructor_id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => {
                if (selectedInstructors.length > 0) {
                  toggleSelection(item.instructor_id);
                }
              }}
              onLongPress={() => toggleSelection(item.instructor_id)}
              style={styles.instructorRow}
            >
              {selectedInstructors.length > 0 && (
                <Checkbox
                  value={selectedInstructors.includes(item.instructor_id)}
                  onValueChange={() => toggleSelection(item.instructor_id)}
                  style={{ marginRight: 10 }}
                />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "bold" }}>
                  {item.instructor_name}
                </Text>
              </View>
              {/* Edit button only visible when not in multi-select mode */}
              {selectedInstructors.length === 0 && (
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: "#6D28D9" }]}
                  onPress={() => {
                    setEditingInstructor(item);
                    setInstructorName(item.instructor_name);
                    setModalVisible(true);
                  }}
                >
                  <Text style={styles.btnText}>Edit</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={{ padding: 10, color: "#9CA3Af" }}>
              No instructors yet.
            </Text>
          }
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />

        {selectedInstructors.length > 0 && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDeleteSelected}
          >
            <Text style={styles.btnText}>
              Delete Selected ({selectedInstructors.length})
            </Text>
          </TouchableOpacity>
        )}
        {selectedInstructors.length <= 0 && (
          <TouchableOpacity
            onPress={() => {
              setEditingInstructor(null);
              setInstructorName("");
              setModalVisible(true);
            }}
            style={styles.primaryBtn}
          >
            <Text style={styles.btnText}>Add Instructor</Text>
          </TouchableOpacity>
        )}

        {/* Instructor Modal */}
        <Modal visible={modalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>
                {editingInstructor ? "Edit Instructor" : "Add Instructor"}
              </Text>
              <TextInput
                placeholder="Instructor Name"
                value={instructorName}
                onChangeText={setInstructorName}
                style={styles.input}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: "#6D28D9" }]}
                  onPress={handleSaveInstructor}
                >
                  <Text style={styles.btnText}>
                    {editingInstructor ? "Update" : "Save"}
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
  instructorRow: {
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
