import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator, StatusBar } from 'react-native';

export default function AdminDashboard({ navigation }) {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${API}/dashboard`);
        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error("Error fetching dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#6D28D9" />
      </View>
    );
  }

  return (
    <View style={{flex:1,paddingHorizontal:25}}>
      <StatusBar barStyle="light-content" backgroundColor="#6D28D9" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <MiniContainer title="Total Room Reservation Request" label={stats.room.total} />
          <MiniContainer title="Approved Room Reservation" label={stats.room.approved} />
          <MiniContainer title="Pending Room Reservation" label={stats.room.pending} />

          <MiniContainer title="Total Equipment Request" label={stats.equipment.total} />
          <MiniContainer title="Approved Equipment Reservation" label={stats.equipment.approved} />
          <MiniContainer title="Pending Equipment Reservation" label={stats.equipment.pending} />

          <MiniContainer title="Total Users" label={stats.users.total} />
          <MiniContainer title="Total Faculty" label={stats.users.faculty} />
          <MiniContainer title="Total Students" label={stats.users.students} />
        </View>
      </ScrollView>
    </View>
  )
}

const MiniContainer = ({ title, label}) => {
  return (
    <View style={styles.welcomeMiniContainerStyle}>
      <View style={styles.welcomeSubMiniContainerStyle}>
        <Text style={styles.welcomeMiniTitle}>{title}</Text>
      </View>
      <Text style={styles.welcomeMiniLabel}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
    flexDirection: 'column',
    gap: 10,
    paddingVertical: 10,
  },
  welcomeMiniContainerStyle: {
    backgroundColor: "lightgrey",
    width: '100%',
    height: 55,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
  },
  welcomeSubMiniContainerStyle: {
    backgroundColor: "lightgrey",
    width: '85%',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  welcomeMiniTitle: {
    fontSize: 14,
    fontWeight:'600',
    paddingLeft: 10,
  },
  welcomeMiniLabel: {
    fontSize: 16,
    fontWeight:'600',
    paddingLeft: 10,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  }
});