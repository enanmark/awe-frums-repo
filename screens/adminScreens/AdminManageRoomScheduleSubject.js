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

export default function AdminManageRoomScheduleSubject() {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectDesc, setSubjectDesc] = useState("");
  const [editingSubject, setEditingSubject] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Selection
  const [selectedSubjects, setSelectedSubjects] = useState([]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchSubjects();
    setRefreshing(false);
  };

  const fetchSubjects = useCallback(async () => {
    try {
      const res = await fetch(`${API}/subjects`);
      if (res.ok) {
        const data = await res.json();
        setSubjects(data);
      } else {
        setSubjects([]);
      }
    } catch (err) {
      console.error("Error fetching subjects:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchSubjects();
    }, [fetchSubjects])
  );

  // Save or update subject
  const handleSaveSubject = async () => {
    if (!subjectCode.trim() || !subjectDesc.trim()) {
      Alert.alert("Error", "Please enter subject code and description.");
      return;
    }
    try {
      const url = editingSubject
        ? `${API}/subjects/${editingSubject.subject_id}`
        : `${API}/subjects`;
      const method = editingSubject ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject_code: subjectCode, subject_desc: subjectDesc }),
      });
      const data = await res.json();

      if (res.ok) {
        Alert.alert("Success", data.message);
        setSubjectCode("");
        setSubjectDesc("");
        setEditingSubject(null);
        setModalVisible(false);
        fetchSubjects();
      } else {
        Alert.alert("Error", data.message || "Failed to save subject");
      }
    } catch (err) {
      console.error("Error saving subject:", err);
      Alert.alert("Error", "Server error while saving subject");
    }
  };

  // Toggle single selection
  const toggleSelection = (subjectId) => {
    if (selectedSubjects.includes(subjectId)) {
      setSelectedSubjects(selectedSubjects.filter((id) => id !== subjectId));
    } else {
      setSelectedSubjects([...selectedSubjects, subjectId]);
    }
  };

  // Select all
  const toggleSelectAll = () => {
    if (selectedSubjects.length === subjects.length) {
      setSelectedSubjects([]);
    } else {
      setSelectedSubjects(subjects.map((s) => s.subject_id));
    }
  };

  // Bulk delete
  const handleDeleteSelected = () => {
    if (selectedSubjects.length === 0) {
      Alert.alert("No selection", "Please select at least one subject.");
      return;
    }

    Alert.alert(
      "Confirm Delete",
      `Are you sure you want to delete ${selectedSubjects.length} subject(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(
                `${API}/subjects?ids=${selectedSubjects.join(",")}`,
                { method: "DELETE" }
              );
              const data = await res.json();
              if (res.ok) {
                Alert.alert("Deleted", data.message);
                setSelectedSubjects([]);
                fetchSubjects();
              } else {
                Alert.alert("Error", data.message || "Failed to delete subjects");
              }
            } catch (err) {
              console.error(err);
              Alert.alert("Error", "Server error while deleting subjects");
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
        {selectedSubjects.length > 0 && (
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
                selectedSubjects.length === subjects.length &&
                subjects.length > 0
              }
              onValueChange={toggleSelectAll}
              style={{ marginRight: 10 }}
            />
            <Text>Select All</Text>
          </View>
        )}

        {/* List of Subjects */}
        <View style={styles.listHeader}>
          <Text style={{ color: "white" }}>List of Subjects</Text>
        </View>

        <FlatList
          data={subjects}
          keyExtractor={(item) => String(item.subject_id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => {
                if (selectedSubjects.length > 0) {
                  toggleSelection(item.subject_id);
                }
              }}
              onLongPress={() => toggleSelection(item.subject_id)}
              style={styles.subjectRow}
            >
              {selectedSubjects.length > 0 && (
                <Checkbox
                  value={selectedSubjects.includes(item.subject_id)}
                  onValueChange={() => toggleSelection(item.subject_id)}
                  style={{ marginRight: 10 }}
                />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "bold" }}>{item.subject_code}</Text>
                <Text>{item.subject_desc}</Text>
              </View>
              {selectedSubjects.length === 0 && (
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: "#6D28D9" }]}
                  onPress={() => {
                    setEditingSubject(item);
                    setSubjectCode(item.subject_code);
                    setSubjectDesc(item.subject_desc);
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
              No subjects yet.
            </Text>
          }
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />

        {selectedSubjects.length > 0 && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDeleteSelected}
          >
            <Text style={styles.btnText}>
              Delete Selected ({selectedSubjects.length})
            </Text>
          </TouchableOpacity>
        )}
        {selectedSubjects.length <= 0 && (
          <TouchableOpacity
            onPress={() => {
              setEditingSubject(null);
              setSubjectCode("");
              setSubjectDesc("");
              setModalVisible(true);
            }}
            style={styles.primaryBtn}
          >
            <Text style={styles.btnText}>Add Subject</Text>
          </TouchableOpacity>
        )}

        {/* Subject Modal */}
        <Modal visible={modalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>
                {editingSubject ? "Edit Subject" : "Add Subject"}
              </Text>
              <TextInput
                placeholder="Subject Code"
                value={subjectCode}
                onChangeText={setSubjectCode}
                style={styles.input}
              />
              <TextInput
                placeholder="Subject Description"
                value={subjectDesc}
                onChangeText={setSubjectDesc}
                style={styles.input}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: "#6D28D9" }]}
                  onPress={handleSaveSubject}
                >
                  <Text style={styles.btnText}>
                    {editingSubject ? "Update" : "Save"}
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
  subjectRow: {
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