import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  TouchableOpacity,
  FlatList,
  Text,
  StyleSheet,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import Checkbox from "expo-checkbox";

export default function AdminManageEquipmentCategory({ navigation }) {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`${API}/categories`);
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    } finally {
      setLoading(false);
    }
  }, [fetch]);

  useEffect(() => {
    fetchCategories();
  }, []);

  // Save or update category
  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Category name is required.");
      return;
    }
    try {
      const url = editingCategory
        ? `${API}/categories/${editingCategory.category_id}`
        : `${API}/categories`;
      const method = editingCategory ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();

      if (res.ok) {
        Alert.alert("Success", data.message);
        setName("");
        setEditingCategory(null);
        setModalVisible(false);
        fetchCategories();
      } else {
        Alert.alert("Error", data.message || "Failed to save category");
      }
    } catch (err) {
      console.error("Error saving category:", err);
    }
  };

  // Delete multiple
  const handleDeleteSelected = () => {
    if (selectedCategories.length === 0) {
      Alert.alert("No selection", "Select at least one category");
      return;
    }
    Alert.alert(
      "Confirm",
      `Delete ${selectedCategories.length} category(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(
                `${API}/categories?ids=${selectedCategories.join(",")}`,
                { method: "DELETE" }
              );
              const data = await res.json();
              if (res.ok) {
                Alert.alert("Deleted", data.message);
                setSelectedCategories([]);
                fetchCategories();
              } else {
                Alert.alert("Error", data.message || "Failed to delete");
              }
            } catch (err) {
              console.error("Error deleting:", err);
            }
          },
        },
      ]
    );
  };

  // Helpers
  const toggleSelection = (id) => {
    if (selectedCategories.includes(id)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== id));
    } else {
      setSelectedCategories([...selectedCategories, id]);
    }
  };

  const resetForm = () => {
    setName("");
    setEditingCategory(null);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size={50} color="#6D28D9" />
      </View>
    );
  }

  return (
    <View style={{flex:1,paddingHorizontal:15}}>
      <View style={{flex:1}}>
        <View style={styles.listHeader}>
            <Text style={{ color: "white" }}>List of Rooms</Text>
        </View>

        <FlatList
          data={categories}
          keyExtractor={(item) => String(item.category_id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              onLongPress={() => toggleSelection(item.category_id)}
              style={styles.row}
            >
              {selectedCategories.length > 0 && (
                <Checkbox
                  value={selectedCategories.includes(item.category_id)}
                  onValueChange={() => toggleSelection(item.category_id)}
                  style={{ marginRight: 10 }}
                />
              )}
              <Text style={{ flex: 1 }}>{item.category_name}</Text>
              {selectedCategories.length === 0 && (
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: "#6D28D9" }]}
                  onPress={() => {
                    setEditingCategory(item);
                    setName(item.category_name);
                    setModalVisible(true);
                  }}
                >
                  <Text style={styles.btnText}>Edit</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={{ padding: 10, color: "#9CA3Af" }}>No categories</Text>
          }
        />

        {selectedCategories.length > 0 && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDeleteSelected}
          >
            <Text style={styles.btnText}>
              Delete Selected ({selectedCategories.length})
            </Text>
          </TouchableOpacity>
        )}
        {/* Add category button */}
        {selectedCategories.length <= 0 && (
            <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
                resetForm();
                setModalVisible(true);
            }}
            >
            <Text style={styles.btnText}>Add Category</Text>
            </TouchableOpacity>
        )}

        {/* Modal */}
        <Modal visible={modalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>
                {editingCategory ? "Edit Category" : "Add Category"}
              </Text>
              <TextInput
                placeholder="Category name"
                value={name}
                onChangeText={setName}
                style={styles.input}
              />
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
  listHeader: {
    backgroundColor: "#9CA3Af",
    width: "100%",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    marginTop: 10,
  },
  primaryBtn: {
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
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
});
