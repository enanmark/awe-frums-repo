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

export default function StudentViewEquipmentReservation() {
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

  // Fetch reservations
  const fetchReservations = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/equipment-reservations`);
      const data = await res.json();
      if (res.ok) {
        setReservations(data.filter((r) => r.user_id === userId));
      } else {
        Alert.alert("Error", data.message || "Failed to fetch equipment reservations.");
      }
    } catch (err) {
      console.error("Error fetching equipment reservations:", err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchReservations();
    }, [])
  );

  const handleAction = async (id, action, userName) => {
      try {
        const res = await fetch(`${API}/equipment-reservations/${id}/${action}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ user_name: userName, user_now: userId }), // send acting user's name
        });
    
        const data = await res.json();
        if (res.ok) {
          Alert.alert("Success", data.message || `Reservation ${action}d`);
          fetchReservations();
        } else {
          Alert.alert("Error", data.message || `Failed to ${action} reservation`);
        }
      } catch (err) {
        console.error(`Error ${action} equipment reservation:`, err);
      }
    };

  const renderItem = ({ item }) => {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{item.equipment_name}</Text>
        <Text>Requested by: {item.user_name}</Text>
        <Text>
          Time: {item.equipment_reservation_start_time} - {item.equipment_reservation_end_time}
        </Text>
        <Text>Purpose: {item.equipment_reservation_purpose}</Text>
        <Text>Status: {item.equipment_reservation_status}</Text>
        <Text>Request created at: {item.equipment_reservation_creation_date}</Text>
        <View style={styles.actions}>
            {item.equipment_reservation_status === "borrowed" && (
                <TouchableOpacity
                    style={[styles.btn, { backgroundColor: "green" }]}
                    onPress={() => handleAction(item.equipment_reservation_id, "return")}
                > 
                    <Text style={styles.btnText}>Return</Text>
                </TouchableOpacity>
            )}
            {(item.equipment_reservation_status === "pending" || 
                item.equipment_reservation_status === "approved" )&& (
                <TouchableOpacity
                    style={[styles.btn, { backgroundColor: "red" }]}
                    onPress={() => handleAction(item.equipment_reservation_id, "cancel")}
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
        <Text style={{ fontWeight: "bold" }}>My Equipment Reservation</Text>
      </View>

      {loading ? (
        <ActivityIndicator size={40} color="#6D28D9" />
      ) : (
        <FlatList
          data={reservations}
          keyExtractor={(item) =>  item.equipment_reservation_id.toString()} //String(item.reservation_id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", color: "#888", marginTop: 20 }}>
              No pending equipment reservation requests.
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
