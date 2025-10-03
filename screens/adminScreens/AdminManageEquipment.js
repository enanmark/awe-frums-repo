import React, { useState, useCallback, useEffect } from "react";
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
import { Picker } from "@react-native-picker/picker";
import Checkbox from "expo-checkbox";
import { API } from '../../others/config/Api';

export default function AdminManageEquipment({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [equipment, setEquipment] = useState([]);
  const [categories, setCategories] = useState([]); // 🔹 categories
  const [selectedEquipment, setSelectedEquipment] = useState([]);

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("available");
  const [categoryId, setCategoryId] = useState(null); // 🔹 categoryId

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
  }, [fetch]);

  // 🔹 Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`${API}/categories`);
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  }, [fetch]);

  useFocusEffect(
    useCallback(() => {
      fetchEquipment();
      fetchCategories(); // 🔹 load categories too
    }, [fetchEquipment, fetchCategories])
  );

  // Reset form
  const resetForm = () => {
    setEditingEquipment(null);
    setName("");
    setDescription("");
    setStatus("available");
    setCategoryId(null);
  };

  // Save equipment (add or update)
  const handleSave = async () => {
    
    if (!name.trim()) {
      Alert.alert("Error", "Name is required.");
      return;
    }
    
    const payload = {
      name,
      description,
      status,
      category_id: categoryId, // 🔹 send category_id instead of text
    };
    try {
      const url = editingEquipment
        ? `${API}/equipment/${editingEquipment.equipment_id}`
        : `${API}/equipment`;
      const method = editingEquipment ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        Alert.alert("Success", data.message || "Equipment saved.");
        setModalVisible(false);
        resetForm();
        fetchEquipment();
      } else {
        Alert.alert("Error", data.message || "Failed to save equipment.");
      }
    } catch (err) {
      console.error("Error saving equipment:", err);
    }
  };

  // Delete selected equipment
  const handleDeleteSelected = async () => {
    if (selectedEquipment.length === 0) {
      Alert.alert("No selection", "Please select at least one equipment.");
      return;
    }

    Alert.alert(
      "Confirm Delete",
      `Delete ${selectedEquipment.length} equipment item(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(
                `${API}/equipment?ids=${selectedEquipment.join(",")}`,
                { method: "DELETE" }
              );
              const data = await res.json();
              if (res.ok) {
                Alert.alert("Deleted", data.message);
                setSelectedEquipment([]);
                fetchEquipment();
              } else {
                Alert.alert("Error", data.message || "Failed to delete.");
              }
            } catch (err) {
              console.error("Error deleting equipment:", err);
            }
          },
        },
      ]
    );
  };

  // Toggle selection
  const toggleSelection = (id) => {
    if (selectedEquipment.includes(id)) {
      setSelectedEquipment(selectedEquipment.filter((s) => s !== id));
    } else {
      setSelectedEquipment([...selectedEquipment, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedEquipment.length === equipment.length) {
      setSelectedEquipment([]);
    } else {
      setSelectedEquipment(equipment.map((e) => e.equipment_id));
    }
  };

  return (
    <View style={{flex:1,paddingHorizontal:15}}>
      <View style={{flex:1}}>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: "#6D28D9" }]}
          onPress={() => navigation.navigate("AdminManageEquipmentCategory")}
        >
          <Text style={styles.btnText}>Manage Categories</Text>
        </TouchableOpacity>
        {selectedEquipment.length > 0 && (
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
            <Checkbox
              value={selectedEquipment.length === equipment.length && equipment.length > 0}
              onValueChange={toggleSelectAll}
              style={{ marginLeft: 10,marginRight:10 }}
            />
            <Text>Select All</Text>
          </View>
        )}

        {/* Equipment list */}
        {loading ? (
          <ActivityIndicator size={40} color="#6D28D9" />
        ) : (
          <FlatList
            data={equipment}
            keyExtractor={(item) => String(item.equipment_id)}
            renderItem={({ item }) => (
              <TouchableOpacity
                onLongPress={() => toggleSelection(item.equipment_id)}
                style={styles.row}
              >
                {selectedEquipment.length > 0 && (
                  <Checkbox
                    value={selectedEquipment.includes(item.equipment_id)}
                    onValueChange={() => toggleSelection(item.equipment_id)}
                    style={{ marginRight: 10 }}
                  />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "bold" }}>
                    {item.equipment_name}
                  </Text>
                  <Text>{item.equipment_desc}</Text>
                  <Text>Status: {item.equipment_status}</Text>
                  <Text>Category: {item.category_name || "Uncategorized"}</Text>
                </View>
                {selectedEquipment.length === 0 && (
                  <TouchableOpacity
                    style={[styles.smallBtn, { backgroundColor: "#6D28D9" }]}
                    onPress={() => {
                      setEditingEquipment(item);
                      setName(item.equipment_name);
                      setDescription(item.equipment_desc);
                      setStatus(item.equipment_status);
                      setCategoryId(item.category_id || null); // 🔹 set categoryId
                      setModalVisible(true);
                    }}
                  >
                    <Text style={styles.btnText}>Edit</Text>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={{ padding: 10, color: "#9CA3Af" }}>No equipment yet.</Text>
            }
          />
        )}

        {/* Bulk delete */}
        {selectedEquipment.length > 0 && (
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteSelected}>
            <Text style={styles.btnText}>
              Delete Selected ({selectedEquipment.length})
            </Text>
          </TouchableOpacity>
        )}

        {/* Add Equipment Button */}
        {selectedEquipment.length <= 0 && (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              resetForm();
              setModalVisible(true);
            }}
          >
            <Text style={styles.btnText}>Add Equipment</Text>
          </TouchableOpacity>
        )}

        {/* Modal */}
        <Modal visible={modalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>
                {editingEquipment ? "Edit Equipment" : "Add Equipment"}
              </Text>

              <TextInput
                placeholder="Equipment Name"
                value={name}
                onChangeText={setName}
                style={styles.input}
              />
              <TextInput
                placeholder="Description"
                value={description}
                onChangeText={setDescription}
                style={styles.input}
              />

              {/* Status Picker */}
              <Text style={styles.label}>Status:</Text>
              <Picker selectedValue={status} onValueChange={setStatus}>
                <Picker.Item label="Available" value="available" />
                <Picker.Item label="Reserved" value="reserved" />
                <Picker.Item label="Borrowed" value="borrowed" />
                <Picker.Item label="Out of Service" value="out of service" />
              </Picker>

              {/* 🔹 Category Picker */}
              <Text style={styles.label}>Category:</Text>
              <Picker
                selectedValue={categoryId}
                onValueChange={setCategoryId}
                style={styles.input}
              >
                <Picker.Item label="Select Category" value={null} />
                {categories.map((cat) => (
                  <Picker.Item key={cat.category_id} label={cat.category_name} value={cat.category_id} />
                ))}
              </Picker>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: "#6D28D9" }]}
                  onPress={handleSave}
                >
                  <Text style={styles.btnText}>Save</Text>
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
}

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
