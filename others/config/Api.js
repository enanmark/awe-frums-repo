// export const API = "http://192.168.1.8:5000";
export const API = "https://srv1046739.hstgr.cloud";


// room(room_id,room_name)
// room_reservation(room_reservation_id,sem_sy_id,room_id,user_id,subject_id,
//     year_section_id,room_reservation_date,room_reservation_start_time,
//     room_reservation_end_time,room_reservation_status(pending,approved,cancelled),
//     room_reservation_created_at)
// room_reservation_log(room_reservation_log_id,user_id,room_reservation_log_action,
//     room_reservation_log_created_at)
// sem_sy(sem_sy_id,sem_sy_semester,sem_sy_school_year,sem_sy_start_date,sem_sy_end_date,
//     sem_sy_is_active)
// user(user_id,user_name,user_email,user_password,user_role(admin,instructor,student))
// subject(subject_id,subject_code)
// year_section(year_section_id,year_section_name)
// schedule(schedule_id,sem_sy_id,room_id,user_id(null),subject_id,year_section_id,
//     schedule_start_time,schedule_end_time)
// schedule_per_day(schedule_per_day_id,schedule_id,schedule_per_day_date,schedule_per_day_day)