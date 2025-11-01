//Login.js
import React, { useContext, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, View, Image, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Formik } from 'formik';
import {Ionicons} from '@expo/vector-icons';
import { AuthContext } from "../others/context/AuthContext";
import { API } from './../others/config/Api';

export default function Login({ navigation }) {
  const [hidePassword, setHidePassword] = useState(true);
  const [loading, setLoading] = useState(false);
  const { signIn } = useContext(AuthContext); 

  const handleLogin = async (values, { resetForm }) => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        Alert.alert('Login failed', data.message || 'Invalid credentials');
      } else {
        await signIn({ accessToken: data.accessToken });
        resetForm();
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Unable to contact server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={{alignItems:'center',marginVertical:'auto'}}>
        <Image style={{width:100,height:100}} resizeMode="cover" source={require('../assets/img/citLogo.png')}/>
        {/* <Text style={styles.screenTitle}>CIT AWE-Based Resource Booking</Text> */}
        <Text style={styles.screenSubTitle}>Login Account</Text>
        <Formik
              initialValues={{ email: "", password: "" }}
              onSubmit={handleLogin}
          >
            {({handleChange, handleBlur, handleSubmit, values}) =>
              <View style={{width:'100%'}}>
                <MyTextInput
                    label="Email"
                    placeholder='shernan@cbsua.edu.ph'
                    onChangeText={handleChange('email')}
                    onBlur={handleBlur('email')}
                    value={values.email}
                    keyboardType='email-address'
                />
                <MyTextInput
                    label="Password"
                    placeholder='* * * * * * * *'
                    onChangeText={handleChange('password')}
                    onBlur={handleBlur('password')}
                    value={values.password}
                    secureTextEntry = {hidePassword}
                    isPassword={true}
                    hidePassword={hidePassword}
                    setHidePassword={setHidePassword}
                />
                <TouchableOpacity style={styles.myButton} onPress={handleSubmit} disabled={loading}>
                  {loading ? (
                      <ActivityIndicator color="#fff" />
                      ) : (
                      <Text style={{color:'white',fontSize:16}}>Login</Text>
                      )}
                </TouchableOpacity>
                <View style={styles.line} />
                <View style={{flexDirection:'row',justifyContent:'center',alignItems:'center',fontSize:15}}>
                  <Text>Don't have an account? </Text>
                  <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
                      <Text style={{color:'#6D28D9',textDecorationLine:'underline'}}>Sign up</Text>
                  </TouchableOpacity>
                </View>
              </View>
            }
          </Formik>
      </View>
    </SafeAreaView>
  );
}
const MyTextInput = ({label,icon, isPassword, hidePassword, setHidePassword, ...props}) => {
    return(
        <View>
            <Text style={{fontSize:13,textAlign:'left'}}>{label}</Text>
            <TextInput style={styles.screenTextInput} {...props} />
            {isPassword && (
                <TouchableOpacity style={styles.eyeIcon} onPress={() => setHidePassword(!hidePassword)}>
                    <Ionicons name={hidePassword ? 'eye-off' : 'eye'} size={30} />
                </TouchableOpacity>
            )}
        </View>
    )
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    paddingHorizontal: 25,
  },
  screenTitle: {
    fontSize: 30,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#6D28D9',
    padding: 10
  },
  screenSubTitle: {
    fontSize: 18,
    marginBottom: 10,
    letterSpacing: 1,
    fontWeight: 'bold',
  },
  screenTextInput: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    height: 60,
    marginVertical: 3,
    marginBottom: 10,
    color: 'black',
    borderWidth: 1,
    borderColor: 'grey',
  },
  eyeIcon: {
    right: 15,
    top: 38,
    position: 'absolute',
    zIndex:1,
  },
  myButton: {
    padding: 15,
    backgroundColor: '#6D28D9',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    marginVertical: 5,
    height: 60,
  },
  line: {
    height: 1,
    width: "100%",
    backgroundColor: 'grey',
    marginVertical: 10,
  }
});