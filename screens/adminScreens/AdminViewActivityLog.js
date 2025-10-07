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
import { format } from "date-fns";

export default function AdminViewActivityLog() {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/activities`);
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