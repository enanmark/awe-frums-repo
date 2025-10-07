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

export default function AdminManageRoomScheduleYearSection() {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [yearSections, setYearSections] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [yearSectionDesc, setYearSectionDesc] = useState("");
  const [editingYearSection, setEditingYearSection] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Selection
  const [selectedYearSections, setSelectedYearSections] = useState([]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchYearSections();
    setRefreshing(false);
  };

  const fetchYearSections = useCallback(async () => {
    try {
      const res = await fetch(`${API}/year-sections`);
      if (res.ok) {
        const data = await res.json();
        setYearSections(data);
      } else {
        setYearSections([]);
      }
    } catch (err) {
      console.error("Error fetching year sections:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchYearSections();
    }, [fetchYearSections])
  );

  // Save or update Year & Section
  const handleSaveYearSection = async () => {
    if (!yearSectionDesc.trim()) {
      Alert.alert("Error", "Please enter Year & Section description.");
      return;
    }
    try {
      const url = editingYearSection
        ? `${API}/year-sections/${editingYearSection.year_section_id}`
        : `${API}/year-sections`;
      const method = editingYearSection ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ year_section_desc: yearSectionDesc }),
      });
      const data = await res.json();

      if (res.ok) {
        Alert.alert("Success", data.message);
        setYearSectionDesc("");
        setEditingYearSection(null);
        setModalVisible(false);
        fetchYearSections();
      } else {
        Alert.alert("Error", data.message || "Failed to save Year & Section");
      }
    } catch (err) {
      console.error("Error saving Year & Section:", err);
      Alert.alert("Error", "Server error while saving Year & Section");
    }
  };

  // Toggle single selection
  const toggleSelection = (yearSectionId) => {
    if (selectedYearSections.includes(yearSectionId)) {
      setSelectedYearSections(
        selectedYearSections.filter((id) => id !== yearSectionId)
      );
    } else {
      setSelectedYearSections([...selectedYearSections, yearSectionId]);
    }
  };

  // Select all
  const toggleSelectAll = () => {
    if (selectedYearSections.length === yearSections.length) {
      setSelectedYearSections([]);
    } else {
      setSelectedYearSections(yearSections.map((y) => y.year_section_id));
    }
  };

  // Bulk delete
  const handleDeleteSelected = () => {
    if (selectedYearSections.length === 0) {
      Alert.alert("No selection", "Please select at least one Year & Section.");
      return;
    }

    Alert.alert(
      "Confirm Delete",
      `Are you sure you want to delete ${selectedYearSections.length} Year & Section(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(
                `${API}/year-sections?ids=${selectedYearSections.join(",")}`,
                { method: "DELETE" }
              );
              const data = await res.json();
              if (res.ok) {
                Alert.alert("Deleted", data.message);
                setSelectedYearSections([]);
                fetchYearSections();
              } else {
                Alert.alert(
                  "Error",
                  data.message || "Failed to delete Year & Section(s)"
                );
              }
            } catch (err) {
              console.error(err);
              Alert.alert("Error", "Server error while deleting Year & Section");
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
        {selectedYearSections.length > 0 && (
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
                selectedYearSections.length === yearSections.length &&
                yearSections.length > 0
              }
              onValueChange={toggleSelectAll}
              style={{ marginRight: 10 }}
            />
            <Text>Select All</Text>
          </View>
        )}

        {/* List of Year & Sections */}
        <View style={styles.listHeader}>
          <Text style={{ color: "white" }}>List of Year & Sections</Text>
        </View>

        <FlatList
          data={yearSections}
          keyExtractor={(item) => String(item.year_section_id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => {
                if (selectedYearSections.length > 0) {
                  toggleSelection(item.year_section_id);
                }
              }}
              onLongPress={() => toggleSelection(item.year_section_id)}
              style={styles.yearSectionRow}
            >
              {selectedYearSections.length > 0 && (
                <Checkbox
                  value={selectedYearSections.includes(item.year_section_id)}
                  onValueChange={() => toggleSelection(item.year_section_id)}
                  style={{ marginRight: 10 }}
                />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "bold" }}>
                  {item.year_section_desc}
                </Text>
              </View>
              {/* Edit button only visible when not in multi-select mode */}
              {selectedYearSections.length === 0 && (
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: "#6D28D9" }]}
                  onPress={() => {
                    setEditingYearSection(item);
                    setYearSectionDesc(item.year_section_desc);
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
              No Year & Sections yet.
            </Text>
          }
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />

        {selectedYearSections.length > 0 && (
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteSelected}>
            <Text style={styles.btnText}>
              Delete Selected ({selectedYearSections.length})
            </Text>
          </TouchableOpacity>
        )}
        {selectedYearSections.length <= 0 && (
          <TouchableOpacity
            onPress={() => {
              setEditingYearSection(null);
              setYearSectionDesc("");
              setModalVisible(true);
            }}
            style={styles.primaryBtn}
          >
            <Text style={styles.btnText}>Add Year & Section</Text>
          </TouchableOpacity>
        )}

        {/* Year & Section Modal */}
        <Modal visible={modalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>
                {editingYearSection ? "Edit Year & Section" : "Add Year & Section"}
              </Text>
              <TextInput
                placeholder="Year & Section Description"
                value={yearSectionDesc}
                onChangeText={setYearSectionDesc}
                style={styles.input}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: "#6D28D9" }]}
                  onPress={handleSaveYearSection}
                >
                  <Text style={styles.btnText}>
                    {editingYearSection ? "Update" : "Save"}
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
  yearSectionRow: {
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
