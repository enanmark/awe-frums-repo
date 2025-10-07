import React, { useState, useEffect, useCallback } from 'react';
import {
  StatusBar,
  View,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  StyleSheet,
  Text,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Checkbox from "expo-checkbox";

export default function AdminManageSemesterAndSchoolYear() {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);

  // Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [semester, setSemester] = useState('');
  const [schoolYear, setSchoolYear] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchSemesters();
    setRefreshing(false);
  };

const resetForm = () => {
  setSemester('');
  setSchoolYear('');
  setStartDate(new Date());
  setEndDate(new Date());
  setEditingId(null);
};

  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0]; // YYYY-MM-DD
  };

  const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

  // Fetch semesters
  const fetchSemesters = useCallback(async () => {
    try {
      const res = await fetch(`${API}/semesters`);
      if (res.ok) {
        const fetched = await res.json();
        // console.log(fetched);
        setSemesters(fetched);
      }
    } catch (err) {
      console.error('Error fetching semesters:', err);
    } finally {
      setLoading(false);
    }
  }, [fetch]);

  useEffect(() => {
    fetchSemesters();
  }, []);

  // Save semester
  const handleSaveSemester = async () => {
  if (!semester.trim() || !schoolYear.trim() || !startDate || !endDate) {
    Alert.alert('Error', 'Please fill in all fields.');
    return;
  }
  const payload = {
    semester,
    school_year: schoolYear,
    start_date: formatDate(startDate),
    end_date: formatDate(endDate),
  };
  console.log("save payload:", payload);
  try {
    const url = editingId
      ? `${API}/semesters/${editingId}`
      : `${API}/semesters`;
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      Alert.alert("Success", data.message);
      resetForm();
      setEditingId(null);
      setModalVisible(false);
      fetchSemesters();
    } else {
      Alert.alert("Error", data.message || "Failed to save semester");
    }
  } catch (err) {
    console.error("Error saving semester:", err);
    Alert.alert("Error", "Server error while saving semester");
  }
};
  const toggleSelection = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((x) => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === semesters.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(semesters.map((s) => s.sem_sy_id));
    }
  };

  //Delete semester
  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) {
      Alert.alert("No selection", "Please select at least one semester.");
      return;
    }

    Alert.alert(
      "Confirm Delete",
      `Delete ${selectedIds.length} semester(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(
                `${API}/semesters?ids=${selectedIds.join(",")}`,
                { method: "DELETE" }
              );
              const data = await res.json();
              if (res.ok) {
                Alert.alert("Deleted", data.message);
                setSelectedIds([]);
                fetchSemesters();
              } else {
                Alert.alert("Error", data.message || "Failed to delete");
              }
            } catch (err) {
              console.error("Delete error:", err);
              Alert.alert("Error", "Server error while deleting");
            }
          },
        },
      ]
    );
  };
  // Set active semester
  const handleSetActive = async (id) => {
    try {
      const res = await fetch(`${API}/semesters/${id}/active`, {
        method: 'PUT',
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert('Success', data.message);
        fetchSemesters();
      } else {
        Alert.alert('Error', data.message || 'Failed to set active');
      }
    } catch (err) {
      console.error('Error setting active semester:', err);
      Alert.alert('Error', 'Server error');
    }
  };
  // When pressing "Update" button
    const handleEdit = (item) => {
      setSemester(item.sem_sy_semester);
      setSchoolYear(item.sem_sy_school_year);
      setStartDate(new Date(item.sem_sy_start_date));
      setEndDate(new Date(item.sem_sy_end_date));
      setEditingId(item.sem_sy_id);
      setModalVisible(true);
      console.log("handleedit: ",item.sem_sy_semester,item.sem_sy_school_year,
        new Date(item.sem_sy_start_date),new Date(item.sem_sy_end_date));
    };
    if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size={80} color="#6D28D9" />
      </View>
    );
  }
  return(
    <View style={{flex: 1,paddingHorizontal:15}}>
      <View style={{flex:1}}>
        {selectedIds.length > 0 && (
          <View
            style={{ flexDirection: "row", alignItems: "center", marginBottom: 5, marginTop:10, marginLeft:10 }}
          >
            <Checkbox
              value={selectedIds.length === semesters.length && semesters.length > 0}
              onValueChange={toggleSelectAll}
              style={{ marginRight: 10 }}
            />
            <Text>Select All</Text>
          </View>
        )}

        <View style={styles.listHeader}>
          <Text style={{ color: 'white' }}>Semester and School Year</Text>
        </View>

        <FlatList
          data={semesters}
          keyExtractor={(item) => String(item.sem_sy_id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => {
                if (selectedIds.length > 0) {
                  toggleSelection(item.sem_sy_id);
                }
              }}
              onLongPress={() => toggleSelection(item.sem_sy_id)}   // 👈 long press delete
              style={styles.row}
            >
              {selectedIds.length > 0 && (
                <Checkbox
                  value={selectedIds.includes(item.sem_sy_id)}
                  onValueChange={() => toggleSelection(item.sem_sy_id)}
                  style={{ marginRight: 10 }}
                />
              )}
              <View>
                <Text style={{ fontWeight: 'bold' }}>
                  {item.sem_sy_semester} - {item.sem_sy_school_year}
                </Text>
                <Text>
                  Start: {formatDisplayDate(item.sem_sy_start_date)}
                </Text>
                <Text>
                  End: {formatDisplayDate(item.sem_sy_end_date)}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {item.sem_sy_status ? (
                  <Text style={{ color: 'green', fontWeight: 'bold', marginRight: 10 }}>
                    ✅ Active
                  </Text>
                ) : (
                  <TouchableOpacity
                    onPress={() => handleSetActive(item.sem_sy_id)}
                    style={[styles.smallBtn, { backgroundColor: '#6D28D9' }]}
                  >
                    <Text style={styles.btnText}>Set Active</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => handleEdit(item)}
                  style={[styles.smallBtn, { backgroundColor: 'orange' }]}
                >
                  <Text style={styles.btnText}>Update</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={{ padding: 10, color: '#9CA3Af' }}>No semesters yet.</Text>}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />

        {selectedIds.length > 0 && (
          <TouchableOpacity
              style={styles.deleteBtn}
              onPress={handleDeleteSelected}
            >
              <Text style={styles.deleteBtnText}>
                Delete Selected ({selectedIds.length})
              </Text>
            </TouchableOpacity>
        )}
        {selectedIds.length <= 0 && (
          <TouchableOpacity
            onPress={() => setModalVisible(true)}
            style={styles.primaryBtn}
          >
            <Text style={styles.btnText}>Add Semester</Text>
          </TouchableOpacity>
        )}
        {/* Modal */}
        <Modal visible={modalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>
                {editingId ? "Update Semester" : "Add Semester"}
              </Text>
              <TextInput
                placeholder="Semester (e.g., 1st, 2nd)"
                value={semester}
                onChangeText={setSemester}
                style={styles.input}
              />
              <TextInput
                placeholder="School Year (e.g., 2025-2026)"
                value={schoolYear}
                onChangeText={setSchoolYear}
                style={styles.input}
                keyboardType='number-pad'
              />

              {/* Start Date */}
              <TouchableOpacity
                onPress={() => setShowStartPicker(true)}
                style={styles.input}
              >
                <Text>{`Start Date: ${formatDisplayDate(startDate)}`}</Text>
              </TouchableOpacity>
              {showStartPicker && (
                <DateTimePicker
                  value={startDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(e, date) => {
                    setShowStartPicker(false);
                    if (date) setStartDate(date);
                  }}
                />
              )}

              {/* End Date */}
              <TouchableOpacity
                onPress={() => setShowEndPicker(true)}
                style={styles.input}
              >
                <Text>{`Start Date: ${formatDisplayDate(endDate)}`}</Text>
              </TouchableOpacity>
              {showEndPicker && (
                <DateTimePicker
                  value={endDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(e, date) => {
                    setShowEndPicker(false);
                    if (date) setEndDate(date);
                  }}
                />
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: '#6D28D9' }]}
                  onPress={handleSaveSemester}
                >
                  <Text style={styles.btnText}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: 'gray' }]}
                  onPress={() => {
                    resetForm();          //
                    setModalVisible(false);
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
  primaryBtn: {
    backgroundColor: '#9CA3Af',
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  btnText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  listHeader: {
    backgroundColor: '#9CA3Af',
    width: '100%',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#ccc',
    justifyContent: 'space-between',
  },
  smallBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginLeft: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    width: '90%',
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between' },
  btn: {
    flex: 1,
    padding: 12,
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteBtn: {
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  deleteBtnText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});
