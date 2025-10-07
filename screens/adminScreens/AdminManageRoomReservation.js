import React, { useEffect, useState, useCallback, useContext } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { format } from "date-fns";
import { AuthContext } from '../../others/context/AuthContext';
import { jwtDecode } from "jwt-decode";

export default function AdminManageRoomReservation() {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [reservations, setReservations] = useState([]);
  const { accessToken } = useContext(AuthContext);
      let userId = null;
        if(accessToken){
          try {
                const decoded = jwtDecode(accessToken);
                userId = decoded.user_id;
              } catch (err) {
                console.error("JWT decode error:", err);
              }
        }

  const fTime = (timeStr) => {
    const [hour, minute] = timeStr.split(":");
    let h = parseInt(hour, 10);
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${minute} ${ampm}`;
    };

  // fetch reservations
  const fetchReservations = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/room-reservations`);
      const data = await res.json();
      if (res.ok) {
        setReservations(data.filter((r) => r.room_reservation_status === "pending"));
      } else {
        Alert.alert("Error", data.message || "Failed to fetch reservations.");
      }
    } catch (err) {
      console.error("Error fetching reservations:", err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchReservations();
    }, [])
  );

  // Approve or reject
  const handleAction = async (id, action, userName) => {
    try {
      const res = await fetch(
        `${API}/room-reservations/${id}/${action}`,
        { method: "PUT",
          headers: {
        "Content-Type": "application/json",
      },body: JSON.stringify({ user_name: userName, user_now: userId }),
        });
      const data = await res.json();

      if (res.ok) {
        Alert.alert("Success", data.message || `Reservation ${action}d`);
        fetchReservations(); // refresh list
      } else {
        Alert.alert("Error", data.message || `Failed to ${action} reservation`);
      }
    } catch (err) {
      console.error(`Error ${action} reservation:`, err);
      Alert.alert("Error", `Could not ${action} reservation`);
    }
  };

  // renderItem
const renderItem = ({ item }) => {
  const dateStr = item.room_reservation_date
    ? format(new Date(item.room_reservation_date), "MMM dd, yyyy")
    : "N/A";

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{item.room_name}</Text>
      <Text>Requested by: {item.user_name}</Text>
      <Text>Date: {dateStr}</Text>
      <Text>
        Time: {fTime(item.room_reservation_start_time)} - {fTime(item.room_reservation_end_time)}
      </Text>
      <Text>Subject: {item.room_reservation_subject}</Text>
      <Text>Year and Section: {item.room_reservation_year_section}</Text>
      <Text>
        Request created at:{" "}
        {format(new Date(item.room_reservation_creation_date), "MMM dd, yyyy HH:mm")}
      </Text>
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: "green" }]}
          onPress={() => handleAction(item.room_reservation_id, "approve",item.user_name)}
        >
          <Text style={styles.btnText}>Approve</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: "red" }]}
          onPress={() => handleAction(item.room_reservation_id, "reject",item.user_name)}
        >
          <Text style={styles.btnText}>Reject</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={{ fontWeight: "bold" }}>Pending Room Reservation Requests</Text>
        <TouchableOpacity
          style={styles.historyBtn}
          onPress={() => navigation.navigate("AdminManageRoomReservationHistory")}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>History</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size={80} color="#6D28D9" />
      ) : (
        <FlatList
          data={reservations}
          keyExtractor={(item) => String(item.room_reservation_id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", color: "#888", marginTop: 20 }}>
              No pending reservation requests.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: "#f1ececff" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ffffff",
    paddingHorizontal: 5,
    height: 40,
    marginBottom: 10,
    borderRadius: 8,
  },
  historyBtn: {
    backgroundColor: "#6D28D9",
    padding: 5,
    borderRadius: 5,
  },
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  title: { fontWeight: "bold", fontSize: 16, marginBottom: 4 },
  actions: { flexDirection: "row", justifyContent: "flex-end", marginTop: 10 },
  btn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginLeft: 8,
  },
  btnText: { color: "white", fontWeight: "bold" },
});
