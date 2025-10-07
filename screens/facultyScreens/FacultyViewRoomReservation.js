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
import { AuthContext } from '../../others/context/AuthContext';
import { jwtDecode } from "jwt-decode";

export default function FacultyViewRoomReservation() {
  const API = "http://srv1046739.hstgr.cloud:3000";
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

  // Fetch reservations
  const fetchReservations = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/room-reservations`);
      const data = await res.json();
      if (res.ok) {
        setReservations(data.filter((r) => r.user_id === userId));
      } else {
        Alert.alert("Error", data.message || "Failed to fetch room reservations.");
      }
    } catch (err) {
      console.error("Error fetching room reservations:", err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchReservations();
    }, [])
  );

  // Approve / Reject action
  const handleAction = async (id, action, userName) => {
    try {
      const res = await fetch(`${API}/room-reservations/${id}/${action}`, {
        method: "PUT",
          headers: {
        "Content-Type": "application/json",
      },body: JSON.stringify({ user_name: userName, user_now: userId }),
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert("Success", data.message || `Reservation ${action}d`);
        fetchReservations();
      } else {
        Alert.alert("Error", data.message || `Failed to ${action} reservation`);
      }
    } catch (err) {
      console.error(`Error ${action} room reservation:`, err);
    }
  };

  const renderItem = ({ item }) => {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{item.room_name}</Text>
        <Text>Requested by: {item.user_name}</Text>
        <Text>Date: {item.room_reservation_date}</Text>
        <Text>Subject: {item.room_reservation_subject}</Text>
        <Text>Year & Section: {item.room_reservation_year_section}</Text>
        <Text>
          Time: {item.room_reservation_start_time} - {item.room_reservation_end_time}
        </Text>
        <Text>Status: {item.room_reservation_status}</Text>
        <Text>Request created at: {item.room_reservation_creation_date}</Text>
        <View style={styles.actions}>
            {(item.room_reservation_status === "pending" )&& (
                <TouchableOpacity
                    style={[styles.btn, { backgroundColor: "red" }]}
                    onPress={() => handleAction(item.room_reservation_id, "cancel",item.user_name)}
                >
                    <Text style={styles.btnText}>Cancel</Text>
                </TouchableOpacity>
            )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={{ fontWeight: "bold" }}>My Room Reservation Requests</Text>
      </View>

      {loading ? (
        <ActivityIndicator size={40} color="#6D28D9" />
      ) : (
        <FlatList
          data={reservations}
          keyExtractor={(item) =>  item.room_reservation_id.toString()} //String(item.reservation_id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", color: "#888", marginTop: 20 }}>
              No pending room reservation requests.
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
    justifyContent: "center",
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
