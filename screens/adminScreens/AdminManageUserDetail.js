import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList, TextInput, TouchableOpacity, Alert, Modal } from 'react-native';
import { Picker } from "@react-native-picker/picker";

export default function AdminManageUserDetail({ route, navigation }) {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const { userId } = route.params;
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: '' });
  
  const [faculty, setFaculty] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [activity, setActivity] = useState([]);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // fetch user detail
  const fetchUser = async () => {
    try {
      const res = await fetch(`${API}/users/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        setForm({ name: data.user_name, email: data.user_email, role: data.user_role });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFaculty = async () => {
      try {
        const res = await fetch(`${API}/instructor-schedule/${userId}`);
        if (res.ok) {
          const data = await res.json();
          setFaculty(data);
        } 
      } catch (err) {
        console.error("Error fetching faculty:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchInstructors = async () => {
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
        }
      };

      const fetchActivity = async () => {
        try {
          const res = await fetch(`${API}/activities/${userId}`);
          if (res.ok) {
            const data = await res.json();
            setActivity(data);
          } else {
            setActivity([]);
          }
        } catch (err) {
          console.error("Error fetching instructors:", err);
        }
      };
    

  useEffect(() => {
    fetchUser();
    fetchFaculty();
    fetchInstructors();
    fetchActivity();
  }, []);

  // update user
  const handleUpdate = async () => {
    try {
      const res = await fetch(`${API}/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert('Success', data.message);
        setEditing(false);
        fetchUser();
        fetchFaculty();
        fetchInstructors();
        fetchActivity();
      } else {
        Alert.alert('Error', data.message || 'Update failed');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Unable to update user');
    }
  };

  // delete user
  const handleDelete = async () => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this user?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await fetch(`${API}/users/${userId}`, 
            { method: 'DELETE' });
            const data = await res.json();
            if (res.ok) {
              Alert.alert('Success', data.message);
              navigation.goBack();
            } else {
              Alert.alert('Error', data.message || 'Delete failed');
            }
          } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Unable to delete user');
          }
        },
      },
    ]);
  };

  const handleAssign = () => {
    setModalVisible(true);
  };

  // Confirm assign
    const confirmAssign = async () => {
      try {
        const res = await fetch(`${API}/instructor-schedule/assign`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: userId,
            instructor_id: selectedInstructor,
          }),
        });
        if (res.ok) {
          Alert.alert("Success", "Instructor assigned successfully!");
          setModalVisible(false);
          setSelectedInstructor("");
          fetchFaculty();
          fetchInstructors();
          fetchActivity();
        } else {
          Alert.alert("Error", "This instructor is already assigned to another faculty.");
        }
      } catch (err) {
        console.error("Error assigning instructor:", err);
        Alert.alert("Error", "Something went wrong.");
      }
    };

  const handleUnAssign = async () => {
      try {
        const res = await fetch(`${API}/instructor-schedule/unassign/${userId}`, 
            { method: 'DELETE' });
  
        if (res.ok) {
          Alert.alert("Success", "Okay!");
          fetchUser();
        fetchFaculty();
        fetchInstructors();
        fetchActivity();
        } else {
          Alert.alert("Error", "Failed to unassign instructor.");
        }
      } catch (err) {
        console.error("Error unassigning instructor:", err);
        Alert.alert("Error", "Something went wrong.");
      }
    }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!editing ? (
        <>
          <Text style={styles.header}>User Details</Text>
          <Text style={styles.label}>Name: <Text style={styles.value}>{user?.user_name}</Text></Text>
          <Text style={styles.label}>Email: <Text style={styles.value}>{user?.user_email}</Text></Text>
          <Text style={styles.label}>Role: <Text style={styles.value}>{user?.user_role}</Text></Text>
          {user?.user_role === "faculty" && (
            <View style={{flexDirection:'row'}}>
              <Text style={styles.label}>Instructor: </Text>
              {faculty.instructor_name ? (
                <View style={{flexDirection:'row'}}>
                  <Text style={{ fontWeight: "bold", color: "green",fontSize:16 }}>
                  {faculty.instructor_name}
                </Text>
                <TouchableOpacity
                  style={{ backgroundColor: "#d92831ff",paddingVertical: 6,
                    paddingHorizontal: 10,borderRadius: 6,marginLeft: 10,marginTop:-2 }}
                  onPress={() => handleUnAssign()}
                >
                  <Text style={styles.buttonText}>Unassign</Text>
                </TouchableOpacity>
                </View>
                ) : (
                <View style={{flexDirection:'row'}}>
                  <Text style={{ fontStyle: "italic", color: "red",fontSize:16  }}>
                  No assign yet
                  </Text>
                  <TouchableOpacity
                  style={{ backgroundColor: "#6D28D9",paddingVertical: 6,
                    paddingHorizontal: 10,borderRadius: 6,marginLeft: 10,marginTop:-2 }}
                  onPress={() => handleAssign()}
                >
                  <Text style={styles.buttonText}>Assign</Text>
                </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          <Text style={[styles.header, { marginTop: 20 }]}>Recent Activity</Text>
          <FlatList
            data={activity}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <Text style={styles.activity}>• {item.user_activity_action} ({new Date(item.user_activity_creation_date).toLocaleString()})</Text>
            )}
            ListEmptyComponent={<Text style={{ color: '#777' }}>No activity yet</Text>}
          />

          {/* Action Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.button, { backgroundColor: '#6D28D9' }]} onPress={() => setEditing(true)}>
              <Text style={styles.buttonText}>Update</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, { backgroundColor: '#cb3434ff' }]} onPress={handleDelete}>
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          <Text style={styles.header}>Edit User</Text>
          <TextInput
            style={styles.input}
            value={form.name}
            onChangeText={(t) => setForm({ ...form, name: t })}
            placeholder="Name"
          />
          <TextInput
            style={styles.input}
            value={form.email}
            onChangeText={(t) => setForm({ ...form, email: t })}
            placeholder="Email"
          />
          <TextInput
            style={styles.input}
            value={form.role}
            onChangeText={(t) => setForm({ ...form, role: t })}
            placeholder="Role"
          />

          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.button, { backgroundColor: '#28a745' }]} onPress={handleUpdate}>
              <Text style={styles.buttonText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, { backgroundColor: 'gray' }]} onPress={() => setEditing(false)}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
      {/* Assign Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={{ fontWeight: "bold", fontSize: 18 }}>
              Assign Instructor
            </Text>
            {userId && (
              <Text style={{ marginTop: 10 }}>
                Faculty: {user?.user_name}
              </Text>
            )}

            <Picker
              selectedValue={selectedInstructor}
              onValueChange={(value) => setSelectedInstructor(value)}
              style={{ width: "100%", marginVertical: 15 }}
            >
              <Picker.Item label="Select Instructor..." value="" />
              {instructors.map((inst) => (
                <Picker.Item
                  key={inst.instructor_id}
                  label={inst.instructor_name}
                  value={inst.instructor_id}
                />
              ))}
            </Picker>

            <View style={{ flexDirection: "row", marginTop: 15 }}>
              <TouchableOpacity
                style={[styles.smallBtn, { backgroundColor: "green", flex: 1 }]}
                onPress={confirmAssign}
              >
                <Text style={styles.buttonText}>Confirm</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.smallBtn, { backgroundColor: "red", flex: 1 }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  label: { fontSize: 16, marginBottom: 4 },
  value: { fontWeight: '600' },
  activity: { fontSize: 14, color: '#333', marginBottom: 6 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  button: { flex: 1, marginHorizontal: 5, padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold',textAlign:'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 10 },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    padding: 20,
    width: "85%",
    borderRadius: 10,
  },
  smallBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginLeft: 5,
  },
});