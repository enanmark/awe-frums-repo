import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Alert,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { API } from '../../others/config/Api';
import { format } from "date-fns";

export default function AdminViewActivityLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchUser, setSearchUser] = useState("");
  const [searchAction, setSearchAction] = useState("");
  const [role, setRole] = useState("");

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (searchUser) query.append("user", searchUser);
      if (searchAction) query.append("actionType", searchAction);
      if (role) query.append("role", role);

      const res = await fetch(`${API}/activities?${query.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setLogs(data);
      } else {
        Alert.alert("Error", data.message || "Failed to fetch activity logs");
      }
    } catch (err) {
      console.error("Error fetching logs:", err);
      Alert.alert("Error", "Server error fetching logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const renderItem = ({ item }) => {
    const createdAt = format(
      new Date(item.user_activity_creation_date),
      "MMM dd, yyyy HH:mm"
    );
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{item.user_name} ({item.user_role})</Text>
        <Text style={styles.actionType}>Action: {item.user_activity_action_type}</Text>
        <Text style={styles.desc}>{item.user_activity_action}</Text>
        <Text style={styles.date}>At: {createdAt}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* 🔎 Filters */}
      <View style={styles.filterBox}>
        <TextInput
          placeholder="Search by User"
          value={searchUser}
          onChangeText={setSearchUser}
          style={styles.input}
        />
        <TextInput
          placeholder="Search by Action Type"
          value={searchAction}
          onChangeText={setSearchAction}
          style={styles.input}
        />
        <TextInput
          placeholder="Filter by Role (Admin/Instructor/Student)"
          value={role}
          onChangeText={setRole}
          style={styles.input}
        />
        <TouchableOpacity style={styles.filterBtn} onPress={fetchLogs}>
          <Text style={styles.filterBtnText}>Apply Filters</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size={40} color="#6D28D9" />
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => String(item.user_activity_id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", marginTop: 20, color: "#888" }}>
              No activity logs available
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: "#f9f9f9" },
  filterBox: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  filterBtn: {
    backgroundColor: "#6D28D9",
    padding: 10,
    borderRadius: 6,
  },
  filterBtnText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  title: { fontWeight: "bold", fontSize: 16, marginBottom: 4 },
  actionType: { fontSize: 14, fontWeight: "600", color: "#6D28D9" },
  desc: { fontSize: 14, marginVertical: 4, color: "#333" },
  date: { fontSize: 12, color: "#666" },
});
