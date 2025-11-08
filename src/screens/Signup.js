import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, View, StatusBar, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Formik } from 'formik';
import { Ionicons } from '@expo/vector-icons';
import * as Yup from 'yup';
import { Picker } from '@react-native-picker/picker';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import { API } from '../config/Api';

const SignUpSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, 'Name must be at least 3 characters')
    .required('Full name is required'),
  email: Yup.string()
    .trim()
    .email('Invalid email format')
    .required('Email is required')
    .matches(/^[A-Za-z0-9._%+-]+@cbsua\.edu\.ph$/i, 'Email must end with @cbsua.edu.ph'),
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/[A-Z]/, 'Must contain at least one uppercase letter')
    .matches(/[a-z]/, 'Must contain at least one lowercase letter')
    .matches(/[0-9]/, 'Must contain at least one number')
    .matches(/[@$!%*?&]/, 'Must contain at least one special character')
    .required('Password is required'),
  role: Yup.string()
    .oneOf(['instructor', 'student'], 'Invalid role')
    .required('Role is required'),
});

export default function Signup({ navigation }) {
  const [hidePassword, setHidePassword] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSignUp = async (values, { resetForm }) => {
    setLoading(true);
    try {
      const response = await fetch(`${API}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Account created successfully!');
        resetForm();
      } else {
        Alert.alert('Error', data.message || 'Something went wrong');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Unable to connect to the server');
    }
    setLoading(false);
  };

  return(
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#602897"/>
      <View style={styles.innerContainer}>
        <Text style={styles.signupText}>Register Account</Text>
        <Formik initialValues={{ name: '', email: '', password: '', role: '' }} 
          validationSchema={SignUpSchema} onSubmit={handleSignUp}>
            {({handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue}) => 
              <View style={styles.formContainer}>
                {/* Full Name */}
                <MyTextInput
                  label="Full Name"
                  placeholder='Shernan Mark Iglesia'
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  value={values.name}
                />
                {touched.name && errors.name && <Text style={styles.ErrorColor}>{errors.name}</Text>}
  
                {/* Email */}
                <MyTextInput
                  label="Email"
                  placeholder='shernan@cbsua.edu.ph'
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  value={values.email}
                  keyboardType='email-address'
                />
                {touched.email && errors.email && <Text style={styles.ErrorColor}>{errors.email}</Text>}
  
                {/* Role Dropdown */}
                <Text style={styles.roleText}>Role</Text>
                <View style={styles.rolePickerContainer}>
                  <Picker
                    selectedValue={values.role}
                    onValueChange={(itemValue) => setFieldValue('role', itemValue)}
                  >
                    <Picker.Item label="Select role" value="" style={{fontSize:16}} />
                    <Picker.Item label="Instructor" value="instructor" style={{fontSize:16}} />
                    <Picker.Item label="Student" value="student" style={{fontSize:16}} />
                  </Picker>
                </View>
                {touched.role && errors.role && <Text style={styles.ErrorColor}>{errors.role}</Text>}
  
                {/* Password */}
                <MyTextInput
                  label="Password"
                  placeholder='* * * * * * * *'
                  onChangeText={handleChange('password')}
                  onBlur={handleBlur('password')}
                  value={values.password}
                  secureTextEntry={hidePassword}
                  isPassword={true}
                  hidePassword={hidePassword}
                  setHidePassword={setHidePassword}
                />
                {touched.password && errors.password && <Text style={styles.ErrorColor}>{errors.password}</Text>}

                <TouchableOpacity style={styles.signupButton} onPress={handleSubmit} disabled={loading}>
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.signupButtonText}>Sign Up</Text>
                  )}
                </TouchableOpacity>
                <View style={styles.line} />
                <View style={styles.lowerContainer}>
                  <Text style={styles.lowerContainerText}>Don't have an account?</Text>
                  <TouchableOpacity>
                    <Text style={styles.signinText} onPress={() => navigation.navigate("Login")}>Sign in</Text>
                  </TouchableOpacity>
                </View>
              </View>
            }
        </Formik>

      </View>
    </SafeAreaView>
  );
};

const MyTextInput = ({label, isPassword, hidePassword, setHidePassword, ...props}) => {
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
  signupText:{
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
    padding: wp('4.5%')
  },
  roleText:{
    fontSize: hp('2.2%'),
    textAlign:'left'
  },
  rolePickerContainer: {
    borderWidth: 1,
    borderColor: 'grey',
    borderRadius: 8,
    marginVertical: 3,
    marginBottom: 10,
    paddingLeft: 5
  },
  eyeIcon:{
    right: 15,
    top: 38,
    position: 'absolute',
    zIndex:1,
  },
  signupButton:{
    backgroundColor: '#602897',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    marginVertical: 5,
    height: hp('7.8%'),//56
  },
  signupButtonText:{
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
  signinText:{
    textDecorationLine: 'underline',
    color: '#602897'
  },
  ErrorColor: {
    color: 'red', 
    fontSize: 12,
    marginBottom: 5,
  }
});