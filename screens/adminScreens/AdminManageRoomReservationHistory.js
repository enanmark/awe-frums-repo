import React, { useEffect, useState, useCallback } from "react";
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

export default function AdminManageRoomReservationHistory() {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [loading, setLoading] = useState(true);
  const [reservations, setReservations] = useState([]);
  const [selected, setSelected] = useState([]); // 🔹 for bulk delete

  const fTime = (timeStr) => {
    const [hour, minute] = timeStr.split(":");
    let h = parseInt(hour, 10);
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${minute} ${ampm}`;
    };

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/room-reservations`);
      const data = await res.json();
      if (res.ok) {
        setReservations(data.filter((r) => r.room_reservation_status !== "pending"));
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
      setSelected(reservations.map((r) => r.room_reservation_id));
    }
  };

  // Bulk delete
  const handleDeleteSelected = async () => {
    if (selected.length === 0) {
      Alert.alert("No selection", "Please select at least one reservation.");
      return;
    }

    Alert.alert(
      "Confirm Delete",
      `Delete ${selected.length} reservation(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(
                `${API}/room-reservations?ids=${selected.join(",")}`,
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
      ]
    );
  };

  const renderItem = ({ item }) => {
  const dateStr = item.room_reservation_date ? format(new Date(item.room_reservation_date), "MMM dd, yyyy") : "N/A";

  return (
    <TouchableOpacity
      onLongPress={() => toggleSelection(item.room_reservation_id)} 
      delayLongPress={300}
      style={[
        styles.card,
        selected.includes(item.room_reservation_id) && { backgroundColor: "#fef3c7" }, // highlight selected
      ]}
    >
      {selected.length > 0 && (
        <Checkbox
          value={selected.includes(item.room_reservation_id)}
          onValueChange={() => toggleSelection(item.room_reservation_id)}
          style={{ marginRight: 10 }}
        />
      )}
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.room_name}</Text>
        <Text>Requested by: {item.user_name}</Text>
        <Text>Date: {dateStr}</Text>
        <Text>
          Time: {fTime(item.room_reservation_start_time)} - {fTime(item.room_reservation_end_time)}
        </Text>
        <Text>Subject: {item.room_reservation_subject}</Text>
        <Text>Year and Section: {item.room_reservation_year_section}</Text>
        <Text>Status: {item.room_reservation_status.toUpperCase()}</Text>
        <Text>Request created at:{" "}
               {format(new Date(item.room_reservation_creation_date), "MMM dd, yyyy HH:mm")}
        </Text>
      </View>
    </TouchableOpacity>
  );
};


  return (
    <View style={styles.container}>
      <Text style={styles.header}>Reservation History</Text>

      {/* Bulk delete controls */}
      {selected.length > 0 && (
        <View style={{ flexDirection: "row", alignItems: "center", marginLeft:13, marginBottom:10 }}>
          <Checkbox
            value={selected.length === reservations.length && reservations.length > 0}
            onValueChange={toggleSelectAll}
            style={{ marginRight: 5 }}
          />
          <Text>Select All</Text>
        </View>
      )}

      {loading ? (
        <ActivityIndicator size={40} color="#6D28D9" />
      ) : (
        <FlatList
          data={reservations}
          keyExtractor={(item) => String(item.room_reservation_id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", color: "#888", marginTop: 20 }}>
              No reservation history yet.
            </Text>
          }
        />
      )}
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
  deleteBtn: {
    padding: 10,
    borderRadius: 8,
  },
  btnText: { color: "white", fontWeight: "bold", textAlign:'center' },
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
