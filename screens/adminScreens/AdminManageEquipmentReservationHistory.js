import React, { useEffect, useState, useCallback, useContext } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from "react-native";
import Checkbox from "expo-checkbox";
import { useFocusEffect } from "@react-navigation/native";
import { format } from "date-fns";
import { AuthContext } from '../../others/context/AuthContext';
import { jwtDecode } from "jwt-decode";
 
export default function AdminManageEquipmentReservationHistory() {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [loading, setLoading] = useState(true);
  const [reservations, setReservations] = useState([]);
  const [selected, setSelected] = useState([]);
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

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/equipment-reservations`);
      const data = await res.json();
      if (res.ok) {
        setReservations(data.filter((r) => r.equipment_reservation_status !== "pending"));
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

  // Toggle selection
  const toggleSelection = (id) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((s) => s !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selected.length === reservations.length) {
      setSelected([]);
    } else {
      setSelected(reservations.map((r) => r.equipment_reservation_id));
    }
  };

  // Bulk delete
  const handleDeleteSelected = async () => {
    if (selected.length === 0) {
      Alert.alert("No selection", "Please select at least one reservation.");
      return;
    }

    Alert.alert("Confirm Delete", `Delete ${selected.length} reservation(s)?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const res = await fetch(
              `${API}/equipment-reservations?ids=${selected.join(",")}`,
              { method: "DELETE" }
            );
            const data = await res.json();
            if (res.ok) {
              Alert.alert("Deleted", data.message || "Reservations removed.");
              setSelected([]);
              fetchReservations();
            } else {
              Alert.alert("Error", data.message || "Failed to delete.");
            }
          } catch (err) {
            console.error("Error deleting reservations:", err);
            Alert.alert("Error", "Server error while deleting.");
          }
        },
      },
    ]);
  };

  // Approve / Reject action
    const handleAction = async (id, action, userName) => {
      try {
        const res = await fetch(`${API}/equipment-reservations/${id}/${action}`, {
          method: "PUT",
          headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ user_name: userName, user_now: userId }),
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
    const createdAtStr = item.equipment_reservation_creation_date
    ? format(new Date(item.equipment_reservation_creation_date), "MMM dd, yyyy hh:mm a")
    : "N/A";
    return (
    <TouchableOpacity
      onLongPress={() => toggleSelection(item.equipment_reservation_id)}
      delayLongPress={300}
      style={styles.card}
    >
      {selected.length > 0 && (
        <Checkbox
          value={selected.includes(item.equipment_reservation_id)}
          onValueChange={() => toggleSelection(item.equipment_reservation_id)}
          style={{ marginRight: 10 }}
        />
      )}
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.equipment_name}</Text>
        <Text>Requested by: {item.user_name}</Text>
        <Text>
          Time: {item.equipment_reservation_start_time} - {item.equipment_reservation_end_time}
        </Text>
        <Text>Purpose: {item.equipment_reservation_purpose}</Text>
        <Text>Status: {item.equipment_reservation_status}</Text>
        <Text>Request created at: {createdAtStr}</Text>
        {item.equipment_reservation_status === 'approved' && (
        <TouchableOpacity
            style={{backgroundColor:'green',padding:7,marginTop:7,borderRadius:8}}
            onPress={() => handleAction(item.equipment_reservation_id, "borrow",item.user_name)}
        > 
            <Text style={styles.btnText}>Borrowed</Text>
        </TouchableOpacity>
      )}
      </View>
    </TouchableOpacity>
  );
};

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Equipment Reservation History</Text>

      {selected.length > 0 && (
        <View style={{ flexDirection: "row", paddingLeft:10, marginBottom:10 }}>
            <Checkbox
              value={selected.length === reservations.length && reservations.length > 0}
              onValueChange={toggleSelectAll}
              style={{ marginRight: 5,marginLeft:5 }}
            />
            <Text>Select All</Text>
          </View>
      )}

      {loading ? (
        <ActivityIndicator size={40} color="#6D28D9" />
      ) : (
        <FlatList
          data={reservations}
          keyExtractor={(item) => item.equipment_reservation_id.toString()}//String(item.reservation_id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", color: "#888", marginTop: 20 }}>
              No equipment reservation history yet.
            </Text>
          }
        />
      )}
      {/* Bulk delete controls */}
      {selected.length > 0 && (
        <TouchableOpacity
          style={[styles.deleteBtn, { backgroundColor: "red" }]}
          onPress={handleDeleteSelected}
        >
          <Text style={styles.btnText}>Delete Selected ({selected.length})</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: "#f1ececff" },
  header: { fontWeight: "bold", fontSize: 18, marginBottom: 10, textAlign: "center" },
  bulkActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    alignItems: "center",
  },
  deleteBtn: {
    padding: 10,
    borderRadius: 8,
  },
  btnText: { color: "white", fontWeight: "bold",textAlign:'center' },
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    flexDirection: "row",
    alignItems: "center",
  },
  title: { fontWeight: "bold", fontSize: 16, marginBottom: 4 },
});