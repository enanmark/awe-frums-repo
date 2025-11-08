import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, StatusBar, Text, View, ScrollView, ActivityIndicator } from 'react-native';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import { API } from '../../config/Api';

export default function AdminDashboard({ navigation }) {
  const [loading, setLoading] = useState(true);

  // if (loading) {
  //   return (
  //     <View style={styles.loaderContainer}>
  //       <ActivityIndicator size="large" color="#602897" />
  //     </View>
  //   );
  // }

  return(
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#602897"/>
      <View style={styles.innerContainer}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.greetText}>Hello Shernan!</Text>
          <View style={styles.mainStatContainer}>
            <View style={styles.statContainer}>
              <StatBox title="Total Room Reservation Request" number='3' />
              <StatBox title="Approved Room Reservation" number='5' />
              <StatBox title="Pending Room Reservation" number='7' />
            </View>
            <View style={styles.statContainer}>
              <StatBox title="Total Equipment Reservation Request" number='4' />
              <StatBox title="Approved Equipment Reservation" number='6' />
              <StatBox title="Pending Equipment Reservation" number='8' />
            </View>
            <View style={styles.statContainer}>
              <StatBox title="Total User" number='5' />
              <StatBox title="Total Instructor" number='7' />
              <StatBox title="Total Student" number='9' />
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const StatBox = ({ title, number}) => {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statBoxNumber}>{number}</Text>
      <Text style={styles.statBoxLabel}>{title}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  loaderContainer:{
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container:{
      flex: 1,
      paddingHorizontal: wp('5.5%')//20
    },
    innerContainer:{
      flex: 1,
    },
    greetText:{
      color: '#602897',
      fontSize: hp('3%'),
      fontWeight: '600',
      paddingVertical: 10
    },
    mainStatContainer:{
      paddingTop: 7,
    },
    statContainer:{
      marginBottom: 7,
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 7,
    },
    statBox:{
      backgroundColor:'#602897',
      padding: 10,
      width: wp('28.3%'),
      height: hp('15%'),
      flexDirection: 'column',
      justifyContent:'center',
      alignItems:'center',
      borderRadius: 8
    },
    statBoxNumber:{
      color: '#FFF',
      fontSize: hp('3%'),
      textAlign: 'center'
    },
    statBoxLabel:{
      color: '#FFF',
      fontSize: hp('1.5%'),
      textAlign: 'center'
    }
})