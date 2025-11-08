import React, { useContext, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar, StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Formik } from 'formik';
import {Ionicons} from '@expo/vector-icons';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import { AuthContext } from "../context/AuthContext";
import { API } from '../config/Api';
 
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

    return(
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#602897"/>
        <View style={styles.innerContainer}>
          <Text style={styles.loginText}>Login Account</Text>
          <Formik initialValues={{ email: "", password: "" }} onSubmit={handleLogin}>
            {({handleChange, handleBlur, handleSubmit, values}) =>
              <View style={styles.formContainer}>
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
                <TouchableOpacity style={styles.loginButton} onPress={handleSubmit} disabled={loading}>
                  {loading ? (
                    <ActivityIndicator color="#fff"/>
                  ) : (
                    <Text style={styles.loginButtonText}>Login</Text>
                  )}
                </TouchableOpacity>
                <View style={styles.line}/>
                <View style={styles.lowerContainer}>
                  <Text style={styles.lowerContainerText}>Don't have an account?</Text>
                  <TouchableOpacity>
                    <Text style={styles.signupText} onPress={() => navigation.navigate("Signup")}>Signup</Text>
                  </TouchableOpacity>
                </View>
              </View>
            }
          </Formik>
        </View>
      </SafeAreaView>
    );
};

const MyTextInput = ({label, icon, isPassword, hidePassword, setHidePassword, ...props}) => {
    return(
        <View>
            <Text style={styles.screenTextInputLabel}>{label}</Text>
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
  container:{
    flex: 1,
    paddingHorizontal: wp('5.5%')//20
  },
  innerContainer:{
    alignItems: 'center',
    marginVertical:'auto',
  },
  loginText:{
    fontSize: hp('3.5'),
    color: '#602897',
    fontWeight: 'bold',
    marginBottom: hp('2')
  },
  formContainer:{
    width: '100%'
  },
  screenTextInputLabel:{
    fontSize: hp('2.2%'),//16px
    textAlign:'left'
  },
  screenTextInput:{
    backgroundColor: 'white',
    borderRadius: 8,
    fontSize: hp('2.2%'),
    height: hp('7.8%'),//56
    marginVertical: 3,
    marginBottom: 10,
    color: 'black',
    borderWidth: 1,
    borderColor: 'grey',
    padding: wp('4.5%') //16
  },
  eyeIcon:{
    right: 15,
    top: 38,
    position: 'absolute',
    zIndex:1,
  },
  loginButton:{
    backgroundColor: '#602897',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    marginVertical: 5,
    height: hp('7.8%'),//56
  },
  loginButtonText:{
    color: '#FFF',
    fontSize: hp('2.2%')
  },
  line:{
    height: 1,
    width: "100%",
    backgroundColor: 'grey',
    marginVertical: 10,
  },
  lowerContainer:{
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText:{
    textDecorationLine: 'underline',
    color: '#602897'
  }
});