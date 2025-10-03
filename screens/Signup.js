import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, View, Image, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Formik } from 'formik';
import { Ionicons } from '@expo/vector-icons';
import * as Yup from 'yup';
import { Picker } from '@react-native-picker/picker';
import { API } from '../others/config/Api';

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
    .oneOf(['Faculty', 'Student'], 'Invalid role')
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={{alignItems:'center',marginVertical:'auto'}}>
        <Image style={{width:100,height:100}} resizeMode="cover" source={require('../assets/img/citLogo.png')}/>
        {/* <Text style={styles.screenTitle}>CIT AWE-Based Resource Booking</Text> */}
        <Text style={styles.screenSubTitle}>Sign Up Account</Text>

        <Formik
          initialValues={{ name: '', email: '', password: '', role: '' }}
          validationSchema={SignUpSchema}
          onSubmit={handleSignUp}
        >
          {({handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue}) =>
            <View style={{width:'100%'}}>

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
              <Text style={{fontSize:13,textAlign:'left'}}>Role</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={values.role}
                  onValueChange={(itemValue) => setFieldValue('role', itemValue)}
                >
                  <Picker.Item label="Select role" value="" style={{fontSize:16}} />
                  <Picker.Item label="Faculty" value="Faculty" style={{fontSize:16}} />
                  <Picker.Item label="Student" value="Student" style={{fontSize:16}} />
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

              {/* Submit */}
              <TouchableOpacity style={styles.myButton} onPress={handleSubmit} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={{color:'white',fontSize:16}}>Sign Up</Text>
                )}
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.line} />

              {/* Login redirect */}
              <View style={{flexDirection:'row',justifyContent:'center',alignItems:'center',fontSize:15}}>
                <Text>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                  <Text style={{color:'#6D28D9',textDecorationLine:'underline'}}>Sign in</Text>
                </TouchableOpacity>
              </View>
            </View>
          }
        </Formik>
      </View>
    </SafeAreaView>
  );
}

// Custom TextInput
const MyTextInput = ({label, isPassword, hidePassword, setHidePassword, ...props}) => {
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
  pickerContainer: {
    borderWidth: 1,
    borderColor: 'grey',
    borderRadius: 8,
    marginVertical: 3,
    marginBottom: 10,
    paddingLeft: 5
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
  },
  ErrorColor: {
    color: 'red', 
    fontSize: 12,
    marginBottom: 5,
  }
});

// //Signup.js
// import React, { useContext, useState } from 'react';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { StyleSheet, View, Image, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
// import { Formik } from 'formik';
// import {Ionicons} from '@expo/vector-icons';
// import * as Yup from 'yup';
// import { API } from '../others/config/Api';

// // Validation schema
// const SignUpSchema = Yup.object().shape({
//   name: Yup.string()
//     .min(3, 'Name must be at least 3 characters')
//     .required('Full name is required'),
//   email: Yup.string()
//     .trim()
//     .email('Invalid email format')
//     .required('Email is required')
//     .matches(/^[A-Za-z0-9._%+-]+@cbsua\.edu\.ph$/i, 'Email must end with @cbsua.edu.ph'),
//   password: Yup.string()
//     .min(8, 'Password must be at least 8 characters')
//     .matches(/[A-Z]/, 'Must contain at least one uppercase letter')
//     .matches(/[a-z]/, 'Must contain at least one lowercase letter')
//     .matches(/[0-9]/, 'Must contain at least one number')
//     .matches(/[@$!%*?&]/, 'Must contain at least one special character')
//     .required('Password is required'),
//   role: Yup.string()
//     .oneOf(['Admin', 'Instructor', 'Student'], 'Invalid role')
//     .required('Role is required'),
// });

// export default function Signup({ navigation }) {
//   const [hidePassword, setHidePassword] = useState(true);
//   const [loading, setLoading] = useState(false);

//   const handleSignUp = async (values, { resetForm }) => {
//     setLoading(true);
//     try {
//       const response = await fetch(`${API}/auth/signup`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(values),
//       });
//       const data = await response.json();

//       if (response.ok) {
//         Alert.alert('Success', 'Account created successfully!');
//         resetForm();
//       } else {
//         Alert.alert('Error', data.message || 'Something went wrong');
//       }
//       } catch (error) {
//         console.error(error);
//         Alert.alert('Error', 'Unable to connect to the server');
//       }
//       setLoading(false);
//       };

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={{alignItems:'center',marginVertical:'auto'}}>
//         <Image style={{width:100,height:100}} resizeMode="cover" source={require('../assets/img/citLogo.png')}/>
//         <Text style={styles.screenTitle}>CIT AWE-Based Resource Booking</Text>
//         <Text style={styles.screenSubTitle}>Sign Up Account</Text>
//         <Formik
//               initialValues={{ name: '', email: '', password: '', role: '' }}
//               validationSchema={SignUpSchema}
//               onSubmit={handleSignUp}
//           >
//             {({handleChange, handleBlur, handleSubmit, values, errors, touched}) =>
//               <View style={{width:'100%'}}>
//                 <MyTextInput
//                 label="Full Name"
//                 placeholder='Shernan Mark Iglesia'
//                 onChangeText={handleChange('name')}
//                 onBlur={handleBlur('name')}
//                 value={values.name}
//                 />
//                 {touched.name && errors.name && <Text style={styles.ErrorColor}>{errors.name}</Text>}

//                 <MyTextInput
//                     label="Email"
//                     placeholder='shernan@cbsua.edu.ph'
//                     onChangeText={handleChange('email')}
//                     onBlur={handleBlur('email')}
//                     value={values.email}
//                     keyboardType='email-address'
//                 />
//                 {touched.email && errors.email && <Text style={styles.ErrorColor}>{errors.email}</Text>}
                
//                 <MyTextInput
//                     label="Role"
//                     placeholder='Role (Instructor, Student)'
//                     onChangeText={handleChange('role')}
//                     onBlur={handleBlur('role')}
//                     value={values.role}
//                 />
//                 {touched.role && errors.role && <Text style={styles.ErrorColor}>{errors.role}</Text>}

//                 <MyTextInput
//                     label="Password"
//                     placeholder='* * * * * * * *'
//                     onChangeText={handleChange('password')}
//                     onBlur={handleBlur('password')}
//                     value={values.password}
//                     secureTextEntry = {hidePassword}
//                     isPassword={true}
//                     hidePassword={hidePassword}
//                     setHidePassword={setHidePassword}
//                 />
//                 {touched.password && errors.password && <Text style={styles.ErrorColor}>{errors.password}</Text>}
//                 <TouchableOpacity style={styles.myButton} onPress={handleSubmit} disabled={loading}>
//                   {loading ? (
//                       <ActivityIndicator color="#fff" />
//                       ) : (
//                       <Text style={{color:'white',fontSize:16}}>Sign Up</Text>
//                       )}
//                 </TouchableOpacity>
//                 <View style={styles.line} />
//                 <View style={{flexDirection:'row',justifyContent:'center',alignItems:'center',fontSize:15}}>
//                   <Text>Already have an account? </Text>
//                   <TouchableOpacity onPress={() => navigation.navigate("Login")}>
//                       <Text style={{color:'#6D28D9',textDecorationLine:'underline'}}>Sign in</Text>
//                   </TouchableOpacity>
//                 </View>
//               </View>
//             }
//           </Formik>
//       </View>
//     </SafeAreaView>
//   );
// }
// const MyTextInput = ({label,icon, isPassword, hidePassword, setHidePassword, ...props}) => {
//     return(
//         <View>
//             <Text style={{fontSize:13,textAlign:'left'}}>{label}</Text>
//             <TextInput style={styles.screenTextInput} {...props} />
//             {isPassword && (
//                 <TouchableOpacity style={styles.eyeIcon} onPress={() => setHidePassword(!hidePassword)}>
//                     <Ionicons name={hidePassword ? 'eye-off' : 'eye'} size={30} />
//                 </TouchableOpacity>
//             )}
//         </View>
//     )
// };
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: 'white',
//     paddingHorizontal: 25,
//   },
//   screenTitle: {
//     fontSize: 30,
//     textAlign: 'center',
//     fontWeight: 'bold',
//     color: '#6D28D9',
//     padding: 10
//   },
//   screenSubTitle: {
//     fontSize: 18,
//     marginBottom: 10,
//     letterSpacing: 1,
//     fontWeight: 'bold',
//   },
//   screenTextInput: {
//     backgroundColor: 'white',
//     padding: 15,
//     borderRadius: 8,
//     fontSize: 16,
//     height: 60,
//     marginVertical: 3,
//     marginBottom: 10,
//     color: 'black',
//     borderWidth: 1,
//     borderColor: 'grey',
//   },
//   eyeIcon: {
//     right: 15,
//     top: 38,
//     position: 'absolute',
//     zIndex:1,
//   },
//   myButton: {
//     padding: 15,
//     backgroundColor: '#6D28D9',
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderRadius: 5,
//     marginVertical: 5,
//     height: 60,
//   },
//   line: {
//     height: 1,
//     width: "100%",
//     backgroundColor: 'grey',
//     marginVertical: 10,
//   },
//   ErrorColor: {
//     color: 'red', 
//     fontSize: 12,
//     marginBottom: 5,
// }
// });
