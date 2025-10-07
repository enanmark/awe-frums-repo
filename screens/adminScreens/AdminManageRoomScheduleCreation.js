import React, { useState, useEffect } from "react";
import { 
  View, Text, TouchableOpacity, StyleSheet, Alert 
} from "react-native";
import { useRoute } from "@react-navigation/native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Formik } from "formik";
import * as Yup from "yup";
import { Picker } from "@react-native-picker/picker";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const ScheduleSchema = Yup.object().shape({
  subject: Yup.string().required("Subject is required"),
  instructor: Yup.string().required("Instructor is required"),
  yearSection: Yup.string().required("Year & Section is required"),
  daysSelected: Yup.array().min(1, "Select at least one day"),
  startTime: Yup.date().required("Start time is required"),
  endTime: Yup.date()
    .required("End time is required")
    .test("is-after", "End time must be after start time", function (value) {
      const { startTime } = this.parent;
      return startTime && value > startTime;
    }),
});

export default function AdminManageRoomScheduleCreation({ navigation }) {
  const API = "http://srv1046739.hstgr.cloud:3000";
  const route = useRoute();
  const { roomId, roomName, activeSemester } = route.params || {};

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // Data states
  const [subjects, setSubjects] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [yearSections, setYearSections] = useState([]);

  // Load data from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subRes, instRes, ysRes] = await Promise.all([
          fetch(`${API}/subjects`),     // Adjust URL
          fetch(`${API}/instructors`),
          fetch(`${API}/year-sections`),
        ]);

        setSubjects(await subRes.json());
        setInstructors(await instRes.json());
        setYearSections(await ysRes.json());
      } catch (err) {
        console.error("❌ Error fetching dropdown data:", err);
      }
    };
    fetchData();
  }, []);

  const formatTime = (date) => {
    if (!date) return "";
    const h = date.getHours();
    const m = date.getMinutes();
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  };

  const handleSaveSchedule = async (values) => {
  try {
    const payload = {
      room_id: roomId,
      sem_sy_id: activeSemester.sem_sy_id,
      subject_id: values.subject,
      instructor_id: values.instructor,
      year_section_id: values.yearSection,
      schedule_start_time: values.startTime.toTimeString().slice(0, 5),
      schedule_end_time: values.endTime.toTimeString().slice(0, 5),
      days: values.daysSelected,
    };

    const res = await fetch(`${API}/schedules`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      Alert.alert("Error", data.message || "Failed to save schedule");
      return;
    }

    Alert.alert("Success", "Schedule saved successfully!");
    navigation.goBack();
  } catch (err) {
    console.error("Error saving schedule:", err);
    Alert.alert("Error", "Something went wrong. Please try again.");
  }
};


  return (
    <View style={{ flex: 1, padding: 15 }}>
      <Formik
        initialValues={{
          subject: "",
          instructor: "",
          yearSection: "",
          daysSelected: [],
          startTime: new Date(),
          endTime: new Date(),
        }}
        validationSchema={ScheduleSchema}
        onSubmit={handleSaveSchedule}
      >
        {({ 
          handleSubmit, values, errors, touched, setFieldValue 
        }) => (
          <View>
            <Text style={styles.title}>Create Room Schedule</Text>

            {/* Subject Picker */}
            <View style={styles.manageContainer}>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={values.subject}
                  onValueChange={(val) => setFieldValue("subject", val)}
                >
                  <Picker.Item label="Select Subject" value="" />
                  {subjects.map((s) => (
                    <Picker.Item
                      key={s.subject_id}
                      label={s.subject_desc}
                      value={s.subject_id}
                    />
                  ))}
                </Picker>
              </View>
              {touched.subject && errors.subject && (
                <Text style={styles.error}>{errors.subject}</Text>
              )}
              <TouchableOpacity
                style={styles.manageButton}
                onPress={() => navigation.navigate("AdminManageRoomScheduleSubject")}
              >
                <Text style={styles.manageButtonText}>Manage Subject</Text>
              </TouchableOpacity>
            </View>

            {/* Instructor Picker */}
            <View style={styles.manageContainer}>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={values.instructor}
                  onValueChange={(val) => setFieldValue("instructor", val)}
                >
                  <Picker.Item label="Select Instructor" value="" />
                  {instructors.map((i) => (
                    <Picker.Item
                      key={i.instructor_id}
                      label={i.instructor_name}
                      value={i.instructor_id}
                    />
                  ))}
                </Picker>
              </View>
              {touched.instructor && errors.instructor && (
                <Text style={styles.error}>{errors.instructor}</Text>
              )}
              <TouchableOpacity
                style={styles.manageButton}
                onPress={() => navigation.navigate("AdminManageRoomScheduleInstructor")}
              >
                <Text style={styles.manageButtonText}>Manage Instructor</Text>
              </TouchableOpacity>
            </View>

            {/* Year & Section Picker */}
            <View style={styles.manageContainer}>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={values.yearSection}
                  onValueChange={(val) => setFieldValue("yearSection", val)}
                >
                  <Picker.Item label="Select Year & Section" value="" />
                  {yearSections.map((ys) => (
                    <Picker.Item
                      key={ys.year_section_id}
                      label={ys.year_section_desc}
                      value={ys.year_section_id}
                    />
                  ))}
                </Picker>
              </View>
              {touched.yearSection && errors.yearSection && (
                <Text style={styles.error}>{errors.yearSection}</Text>
              )}
              <TouchableOpacity
                style={styles.manageButton}
                onPress={() => navigation.navigate("AdminManageRoomScheduleYearSection")}
              >
                <Text style={styles.manageButtonText}>Manage YearSection</Text>
              </TouchableOpacity>
            </View>

            {/* Days */}
            <Text style={styles.label}>Select Days:</Text>
            <View style={styles.daysContainer}>
              {days.map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[
                    styles.dayBtn,
                    values.daysSelected.includes(d) && { backgroundColor: "#6D28D9" },
                  ]}
                  onPress={() => {
                    if (values.daysSelected.includes(d)) {
                      setFieldValue(
                        "daysSelected",
                        values.daysSelected.filter((x) => x !== d)
                      );
                    } else {
                      setFieldValue("daysSelected", [...values.daysSelected, d]);
                    }
                  }}
                >
                  <Text
                    style={{
                      color: values.daysSelected.includes(d) ? "white" : "#333",
                      fontWeight: "bold",
                    }}
                  >
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {touched.daysSelected && errors.daysSelected && (
              <Text style={styles.error}>{errors.daysSelected}</Text>
            )}

            {/* Start Time */}
            <TouchableOpacity
              onPress={() => setShowStartPicker(true)}
              style={styles.inputTime}
            >
              <Text>Start Time: {formatTime(values.startTime)}</Text>
            </TouchableOpacity>
            {showStartPicker && (
              <DateTimePicker
                value={values.startTime}
                mode="time"
                onChange={(e, date) => {
                  setShowStartPicker(false);
                  if (date) setFieldValue("startTime", date);
                }}
              />
            )}

            {/* End Time */}
            <TouchableOpacity
              onPress={() => setShowEndPicker(true)}
              style={styles.inputTime}
            >
              <Text>End Time: {formatTime(values.endTime)}</Text>
            </TouchableOpacity>
            {showEndPicker && (
              <DateTimePicker
                value={values.endTime}
                mode="time"
                onChange={(e, date) => {
                  setShowEndPicker(false);
                  if (date) setFieldValue("endTime", date);
                }}
              />
            )}
            {touched.endTime && errors.endTime && (
              <Text style={styles.error}>{errors.endTime}</Text>
            )}

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#6D28D9" }]}
                onPress={handleSubmit}
              >
                <Text style={styles.btnText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "gray" }]}
                onPress={() => navigation.goBack()}
              >
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Formik>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 15,
    textAlign: "center",
  },
  manageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 5,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    width: "70%",
    marginVertical: 8,
    height: 45,
    justifyContent: 'center'
  },
  inputTime: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  label: {
    fontWeight: "bold",
    marginTop: 12,
  },
  manageButton: {
    backgroundColor:'grey',
    borderRadius: 8,
    width: '25%',
    height: 45,
    justifyContent: 'center'
  },
  manageButtonText: {
    fontSize: 12,
    textAlign: 'center',
    color: 'white'
  },
  daysContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginVertical: 10,
  },
  dayBtn: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    margin: 5,
    minWidth: 50,
    alignItems: "center",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
    marginBottom: 50,
  },
  btn: {
    padding: 15,
    borderRadius: 8,
    minWidth: 125,
    alignItems: "center",
  },
  btnText: {
    color: "white",
    fontWeight: "bold",
  },
  error: {
    color: "red",
    fontSize: 12,
    marginLeft: 5,
  },
});
